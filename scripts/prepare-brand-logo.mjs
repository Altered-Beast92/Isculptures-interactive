import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const emblem = await readFile('public/brand/winged-profile.svg');
const charcoal = '#120f0e';

// Keep the SVG transparent on the site. Give stand-alone icons a dark ground
// so the same gold silhouette also works on light browser and search surfaces.
async function icon(size, rounded = true) {
  const ink = await sharp(emblem).resize(size).png().toBuffer();
  const tile = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <rect width="100%" height="100%" rx="${rounded ? size / 5 : 0}" fill="${charcoal}"/>
  </svg>`);
  return sharp(tile).composite([{input: ink}]).png().toBuffer();
}

await writeFile('app/apple-icon.png', await icon(180, false));
await sharp(await icon(512, false)).webp({lossless: true}).toFile('public/brand/impeccable-sculptures-logo.webp');

// Each directory entry in an ICO points to one embedded PNG.
const sizes = [16, 32, 48, 64];
const images = await Promise.all(sizes.map(size => icon(size)));
await writeFile('app/icon.png', images.at(-1));
const directory = Buffer.alloc(6 + 16 * images.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
let offset = directory.length;
images.forEach((image, i) => {
  const entry = 6 + 16 * i;
  directory[entry] = directory[entry + 1] = sizes[i];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(image.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += image.length;
});
await writeFile('app/favicon.ico', Buffer.concat([directory, ...images]));
