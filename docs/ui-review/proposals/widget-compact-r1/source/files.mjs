import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const fileDigest = (root, file) =>
  createHash('sha256')
    .update(readFileSync(path.join(root, file)))
    .digest('hex');

export function sourceDigest(root, files) {
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(file + '\0');
    hash.update(readFileSync(path.join(root, file)));
    hash.update('\0');
  }
  return hash.digest('hex');
}
