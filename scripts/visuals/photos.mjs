// Read-only. No photo is generated or transformed by this pipeline.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';
import sharp from 'sharp';
const register = readFileSync('provenance/SHA256SUMS.txt', 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((line) => line.split(/\s+/));
const photos = JSON.parse(readFileSync('provenance/photos.json', 'utf8'));
assert.equal(photos.length, 13);
assert.equal(new Set(photos.map(({ source }) => source)).size, 13);
assert.equal(new Set(register.map(([hash]) => hash)).size, 52);
const dir = 'public/images/visuals/';
const files = photos.flatMap(({ id }) =>
  [640, 960, 1280, 1600].map((w) => dir + id + '-' + w + '.webp'),
);
assert.deepEqual(register.map(([, path]) => path).sort(), files.sort());
for (const photo of photos) {
  assert.equal(photo.license, 'CC0-1.0', photo.id);
  assert.equal(photo.licenseUrl, 'https://creativecommons.org/publicdomain/zero/1.0/');
  assert.ok(photo.creator.trim(), photo.id);
  assert.match(photo.originalSha256, /^[a-f0-9]{64}$/);
  const number = photo.source.match(/^https:\/\/www\.pexels\.com\/photo\/[\w-]+-(\d+)\/$/)?.[1];
  assert.ok(
    number && photo.download.startsWith('https://images.pexels.com/photos/' + number + '/'),
    photo.id,
  );
}
assert.deepEqual(
  register.map(([, path]) => path).sort(),
  readdirSync(dir)
    .filter((f) => f.startsWith('capability-') || f.startsWith('stock-'))
    .map((f) => dir + f)
    .sort(),
);
for (const [hash, path] of register) {
  const bytes = readFileSync(path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, path);
  const width = Number(/-(640|960|1280|1600)\.webp$/.exec(path)?.[1]);
  const metadata = await sharp(bytes).metadata();
  assert.equal(metadata.format, 'webp');
  assert.ok(!metadata.exif && !metadata.iptc && !metadata.xmp, path);
  if (process.argv.includes('--export')) {
    assert.ok(readFileSync(path.replace(/^public\//, 'out/')).equals(bytes), path);
  }
  const { info } = await sharp(bytes).raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, width, path);
  assert.equal(info.height, (width * 9) / 16, path);
  console.log('PASS', path, info.width, info.height, hash);
}
