import { format } from 'prettier';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

// Real widget component/serializer, synthetic fixtures, browser layout approximation.
// This does not certify Android launcher font metrics, intents or IME behavior.
const root = resolve('.');
const cache = resolve('.expo/reference-widgets');
const out = resolve('docs/screens');
mkdirSync(cache, { recursive: true });
mkdirSync(out, { recursive: true });
const entry = `
import { createElement, Fragment, isValidElement } from 'react';
export { createElement };
export { TodayWidget } from './src/widgets/TodayWidget';
export { todayWidgetModel } from './src/widgets/model';
export { buildWidgetTree } from './node_modules/react-native-android-widget/src/api/build-widget-tree';
export { routine } from './src/test/fixtures';
export { createLog } from './src/domain/log';
export { createTask } from './src/domain/task';
export function rawTree(node) {
 if (node == null || typeof node === 'boolean') return null;
 if (Array.isArray(node)) return node.flatMap(x => [rawTree(x)]).filter(Boolean);
 if (!isValidElement(node)) return typeof node === 'string' ? node : null;
 if (node.type === Fragment) return rawTree(node.props.children);
 if (!node.type.__name__) return rawTree(node.type(node.props));
 const { children, ...props } = node.props;
 return { type: node.type.__name__, props, children: [children].flat(Infinity).filter(Boolean).map(rawTree).flat(Infinity).filter(Boolean) };
}`;
const outfile = resolve(cache, 'widget.cjs');
await build({
  stdin: { contents: entry, resolveDir: root, loader: 'jsx' },
  outfile,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  plugins: [
    {
      name: 'widget-only-native-stubs',
      setup(b) {
        b.onResolve({ filter: /^react-native-android-widget$/ }, () => ({
          path: 'primitives',
          namespace: 'stub',
        }));
        b.onResolve({ filter: /^react-native$/ }, () => ({
          path: 'rn',
          namespace: 'stub',
        }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path }) =>
          path === 'rn'
            ? { contents: 'export const Image={resolveAssetSource:()=>null};' }
            : {
                contents: [
                  'FlexWidget',
                  'ListWidget',
                  'TextWidget',
                  'SvgWidget',
                ]
                  .map(
                    (name) =>
                      `export { ${name} } from '${root}/node_modules/react-native-android-widget/src/widgets/${name}';`,
                  )
                  .join('\n'),
                resolveDir: root,
              },
        );
      },
    },
  ],
});
const require = createRequire(import.meta.url);
const {
  todayWidgetModel,
  TodayWidget,
  createElement,
  rawTree,
  buildWidgetTree,
  routine,
  createLog,
  createTask,
} = require(outfile);
const now = new Date('2026-10-17T12:00:00');
const routines = [
  'Daily rehub',
  'Mobility 15 min',
  'Stretch 5 min',
  'Walk outside',
  'Core exercises',
].map((name, i) => ({
  ...routine(
    i === 1
      ? { kind: 'weeklyTarget', days: [6, 7], count: 1 }
      : { kind: 'daily' },
  ),
  id: 'habit-' + i,
  name,
  category: 'Sport',
}));
const logs = [
  createLog(routines[2], '2026-10-17', 'done', now),
  createLog(routines[3], '2026-10-17', 'skipped', now),
  createLog(routines[4], '2026-10-17', 'missed', now),
];
const tasks = [
  createTask('pending', '2026-10-17', 'Collect the prescription', now),
  createTask(
    'late',
    '2026-10-15',
    'Zamontowanie kamery przy wejściu do garażu i konfiguracja',
    now,
  ),
  {
    ...createTask('done', '2026-10-17', 'Send the documents', now),
    done: true,
  },
];
const model = todayWidgetModel(
  routines,
  logs,
  now,
  '2026-10-17',
  [{ date: '2026-10-17', content: 'Slow movements today. Call the dentist.' }],
  tasks,
);
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;');
function css(s = {}) {
  const result = {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    position: 'relative',
  };
  for (const [key, value] of Object.entries(s)) {
    if (['paddingHorizontal', 'marginHorizontal'].includes(key)) {
      const p = key.startsWith('padding') ? 'padding' : 'margin';
      result[p + 'Left'] = value;
      result[p + 'Right'] = value;
    } else if (['paddingVertical', 'marginVertical'].includes(key)) {
      const p = key.startsWith('padding') ? 'padding' : 'margin';
      result[p + 'Top'] = value;
      result[p + 'Bottom'] = value;
    } else if (key === 'flex') {
      result.flexGrow = value;
      result.flexShrink = 1;
      result.flexBasis = 0;
    } else
      result[key] =
        value === 'match_parent'
          ? '100%'
          : value === 'wrap_content'
            ? 'auto'
            : value;
  }
  return Object.entries(result)
    .map(
      ([k, v]) =>
        k.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase()) +
        ':' +
        (typeof v === 'number' &&
        ![
          'flexGrow',
          'flexShrink',
          'fontWeight',
          'flexBasis',
          'opacity',
        ].includes(k)
          ? v + 'px'
          : v),
    )
    .join(';');
}
function render(n) {
  if (!n) return '';
  if (Array.isArray(n)) return n.map(render).join('');
  if (typeof n === 'string') return escape(n);
  const p = n.props;
  let style = css(p.style);
  if (n.type === 'TextWidget') {
    style +=
      ';display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:' +
      (p.maxLines || 1) +
      ';overflow:hidden;font-family:Arial,sans-serif;line-height:1.15;justify-content:center;';
    return `<div style="${style}">${escape(p.text ?? '')}</div>`;
  }
  if (n.type === 'SvgWidget') return `<div style="${style}">${p.svg}</div>`;
  if (n.type === 'ListWidget') style += ';flex:1;min-height:0;overflow:auto;';
  return `<div data-kind="${n.type}" style="${style}" aria-label="${escape(p.accessibilityLabel || '')}">${(n.children || []).map(render).join('')}</div>`;
}
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({
  viewport: { width: 400, height: 600 },
  deviceScaleFactor: 1,
});
for (const [width, height] of [
  [180, 110],
  [260, 145],
  [360, 260],
  [360, 480],
  [400, 500],
]) {
  const element = createElement(TodayWidget, { model, height });
  writeFileSync(
    `${cache}/widget-${width}-${height}.json`,
    JSON.stringify(buildWidgetTree(element), null, 2),
  );
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#c4c6ca;padding:8px}svg{width:100%;height:100%}*{scrollbar-width:none}</style><div id="widget" style="width:${width}px;height:${height}px">${render(rawTree(element))}</div>`;
  writeFileSync(`${cache}/widget-${width}-${height}.html`, html);
  await page.setContent(html);
  if (height === 480 || height === 260 || width === 180)
    await page.locator('#widget').screenshot({
      path: `${out}/${height === 480 ? 'widget-full-source' : height === 260 ? 'widget-compact-source' : 'widget-small-source'}.png`,
    });
  if (height === 260) {
    await page
      .locator(
        '[aria-label="Open daily note: Slow movements today. Call the dentist."]',
      )
      .scrollIntoViewIfNeeded();
    await page
      .locator('#widget')
      .screenshot({ path: `${out}/widget-compact-scrolled-source.png` });
  }
}
writeFileSync(
  `${out}/widget-captures.json`,
  await format(
    JSON.stringify(
      {
        method:
          'Actual widget component and native serializer, browser approximation of Android RemoteViews',
        nativeDevice: false,
        sizes: [
          [180, 110],
          [260, 145],
          [360, 260],
          [360, 480],
          [400, 500],
        ],
        scenarioDate: '2026-10-17',
        images: [
          'widget-full-source.png',
          'widget-compact-source.png',
          'widget-compact-scrolled-source.png',
          'widget-small-source.png',
        ],
      },
      null,
      2,
    ),
    { parser: 'json' },
  ),
);
await browser.close();
console.log(
  'Five source-derived widget sizes rendered and serialized. Browser layout approximates Android RemoteViews; no device claim.',
);
