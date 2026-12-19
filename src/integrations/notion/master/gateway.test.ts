import { describe, expect, it, vi } from 'vitest';
import { NotionClient, type NotionFetch } from '../client';
import { masterProperties } from './codec';
import { HttpMasterGateway } from './gateway';
import { masterMarker, masterReadyMarker } from './models';

const text = (value: string) => [{ type: 'text', text: { content: value } }];

// Match the REST contract: descriptions belong to /databases; /data_sources
// updates schemas. IDs deliberately differ so the wrong endpoint cannot pass.
function setup({
  exists = true,
  databaseDescription = '',
  sourceDescription = masterMarker,
} = {}) {
  const request = vi.fn<NotionFetch>().mockImplementation(async (url, init) => {
    const path = new URL(url).pathname.replace('/v1/', '');
    if (path === 'pages/root') return Response.json({ id: 'root' });
    if (path === 'blocks/root/children')
      return Response.json({
        results: exists
          ? [
              {
                id: 'db',
                type: 'child_database',
                child_database: { title: 'Routines' },
              },
            ]
          : [],
        has_more: false,
        next_cursor: null,
      });
    if (path === 'databases' && init.method === 'POST') {
      exists = true;
      return Response.json({ id: 'db' });
    }
    if (path === 'databases/db') {
      if (init.method === 'PATCH') {
        const body = JSON.parse(String(init.body)) as {
          description: ReturnType<typeof text>;
        };
        databaseDescription = body.description
          .map((part) => part.text.content)
          .join('');
      }
      return Response.json({
        id: 'db',
        data_sources: [{ id: 'source' }],
        description: text(databaseDescription),
      });
    }
    if (path === 'data_sources/source') {
      if (init.method === 'PATCH')
        return Response.json({ code: 'validation_error' }, { status: 400 });
      return Response.json({
        id: 'source',
        description: text(sourceDescription),
        properties: Object.fromEntries(
          Object.entries(masterProperties).map(([name, value]) => [
            name,
            { type: Object.keys(value)[0] },
          ]),
        ),
      });
    }
    if (path === 'data_sources/source/query')
      return Response.json({ results: [], has_more: false, next_cursor: null });
    throw new Error(`Unexpected request: ${init.method} ${path}`);
  });
  return {
    request,
    gateway: new HttpMasterGateway(
      new NotionClient('fake', request, async () => {}),
      'root',
    ),
  };
}

describe('Notion routine migration metadata', () => {
  it('finishes an interrupted migration through the database endpoint and reads the shared marker on the next sync', async () => {
    const { gateway, request } = setup();
    const table = await gateway.readRoutines();
    expect(table.initialized).toBe(false);
    await gateway.finishRoutineMigration(table);
    expect((await gateway.readRoutines()).initialized).toBe(true);
    const patches = request.mock.calls.filter(
      ([, init]) => init.method === 'PATCH',
    );
    expect(patches).toHaveLength(1);
    expect(patches[0]?.[0]).toBe('https://api.notion.com/v1/databases/db');
    expect(JSON.parse(String(patches[0]?.[1].body))).toEqual({
      description: text(
        `${masterReadyMarker}\nEdit routines here. Monthly tables hold daily results and notes. Dates are inclusive. Frequencies: daily, selected weekdays, weekly targets on selected weekdays, every X days after completion.`,
      ),
    });
  });

  it('creates a new registry with valid metadata writes, then completes its migration', async () => {
    const { gateway, request } = setup({
      exists: false,
      sourceDescription: '',
    });
    const table = await gateway.readRoutines();
    expect(table.initialized).toBe(false);
    await gateway.finishRoutineMigration(table);
    expect((await gateway.readRoutines()).initialized).toBe(true);
    expect(
      request.mock.calls
        .filter(([, init]) => init.method === 'PATCH')
        .map(([url]) => url),
    ).toEqual([
      'https://api.notion.com/v1/databases/db',
      'https://api.notion.com/v1/databases/db',
    ]);
  });

  it.each([
    { databaseDescription: masterReadyMarker, sourceDescription: masterMarker },
    { databaseDescription: '', sourceDescription: masterReadyMarker },
    { databaseDescription: masterMarker, sourceDescription: masterReadyMarker },
  ])(
    'recognizes completed migration metadata without importing stale monthly definitions: %j',
    async (descriptions) => {
      const { gateway, request } = setup(descriptions);
      expect((await gateway.readRoutines()).initialized).toBe(true);
      expect(
        request.mock.calls.some(([, init]) => init.method === 'PATCH'),
      ).toBe(false);
    },
  );

  it('rejects a foreign database description before making writes', async () => {
    const { gateway, request } = setup({
      databaseDescription: 'Unrelated registry',
    });
    await expect(gateway.readRoutines()).rejects.toThrow(
      'not a RoutineLog master database',
    );
    expect(request.mock.calls.some(([, init]) => init.method === 'PATCH')).toBe(
      false,
    );
  });

  it('keeps migration unfinished after a rejected marker write so a later sync can resume', async () => {
    const { gateway, request } = setup();
    const table = await gateway.readRoutines();
    request.mockResolvedValueOnce(
      Response.json({ code: 'validation_error' }, { status: 400 }),
    );
    await expect(gateway.finishRoutineMigration(table)).rejects.toThrow(
      'saving synchronization metadata',
    );
    expect((await gateway.readRoutines()).initialized).toBe(false);
    await gateway.finishRoutineMigration(table);
    expect((await gateway.readRoutines()).initialized).toBe(true);
  });
});
