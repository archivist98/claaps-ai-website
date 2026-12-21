#!/usr/bin/env node
/**
 * Corrects the prefetch data files in a static export built on Windows.
 *
 * Next.js 16.5.2 names each prefetch file after its segment path, joining the
 * parts with dots (for example `__next.ai-solutions.$d$slug.__PAGE__.txt`),
 * and the browser requests exactly that name. On Windows the exporter builds
 * the path with backslashes, which it does not convert, so the file is written
 * into nested folders (`__next.ai-solutions/$d$slug/__PAGE__.txt`) and every
 * prefetch returns 404. This script moves those files to the names the browser
 * requests. Exports built on macOS or Linux are already flat, so it changes
 * nothing there.
 *
 *   node scripts/flatten-segment-files.mjs [folder=out]
 */
import { existsSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'out');
if (!existsSync(join(root, 'index.html'))) {
  console.error(`No static export found in ${root}.`);
  process.exit(1);
}

function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

let moved = 0;
function visit(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      for (const file of filesIn(path)) {
        const flatName = `${entry.name}.${relative(path, file).split(sep).join('.')}`;
        renameSync(file, join(dir, flatName));
        moved += 1;
      }
      rmSync(path, { recursive: true, force: true });
    } else if (entry.name !== '_next') {
      visit(path);
    }
  }
}

visit(root);
console.log(
  moved
    ? `Moved ${moved} prefetch files to their requested names in ${root}.`
    : 'Prefetch files already in place.',
);
