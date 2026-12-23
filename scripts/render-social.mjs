import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

// Sharp's SVG renderer cannot load the background through a relative WebP URL.
const sky = 'images/tarantula-2000.webp';
const background = await sharp(`public/${sky}`).resize(1470).greyscale().png().toBuffer();
const source = await readFile('public/og-default.svg', 'utf8');
const svg = source.replace(sky, `data:image/png;base64,${background.toString('base64')}`);
await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9 })
    .toFile('public/og-default.png');
