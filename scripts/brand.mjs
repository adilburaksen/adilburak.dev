// Regenerate the identity kit and site icons with Node 22.18+ and librsvg.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { palette } from '../src/brand.ts';
import { badge, lockup, signature, themes } from './logo.mjs';

const out = 'dist-brand/0racLe-eye';
for (const folder of ['web', 'marks', 'logos', 'signatures']) {
  mkdirSync(`${out}/${folder}`, { recursive: true });
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const render = (source, width) => execFileSync('rsvg-convert', ['--width', String(width)], { input: source, maxBuffer: 5e6 });
function exportPair(name, source, width) {
  writeFileSync(`${out}/${name}.svg`, source);
  writeFileSync(`${out}/${name}.png`, render(source, width));
}
for (const [name, theme] of Object.entries(themes)) {
  exportPair('logos/0racLe-' + name, svg(564, 120, lockup(theme)), 2256);
  exportPair('marks/eye-' + name, svg(120, 120, badge(theme)), 1200);
  exportPair('signatures/0racLe-' + name, svg(207, 36, signature(theme)), 1656);
}

// Square, full-bleed avatar leaves clearance for circular crops and app masks.
const tile = (radius, inset) => `
  <rect width="120" height="120" rx="${radius}" fill="${palette.ink}"/>
  <g transform="translate(${inset} ${inset}) scale(${1 - inset / 60})">${badge(themes.dark)}</g>`;
const avatar = svg(120, 120, tile(0, 12));
exportPair('avatar', avatar, 1024);
writeFileSync('public/apple-touch-icon.png', render(avatar, 180));
for (const size of [192, 512]) writeFileSync(`public/icon-${size}.png`, render(avatar, size));

// At tab size, give the angled brackets a little extra weight.
const tiny = `
  <rect width="16" height="16" rx="3.3" fill="${palette.ink}"/>
  <path fill="${palette.white}" d="M.5 8Q4 3 8 3L7 4.6Q5 5 2.5 8L5 10.5L4 11.7ZM15.5 8Q12 13 8 13L9 11.4Q11 11 13.5 8L11 5.5L12 4.3Z"/>
  <circle cx="8" cy="8" r="2.6" stroke="${palette.cyan}" fill="none" stroke-width="1.35"/>
  <path fill="${palette.cyan}" d="M4 12 10.5 4H12L5.5 12Z"/>`;
const favicon = svg(16, 16, tiny);
writeFileSync('public/favicon.svg', svg(120, 120, tile(25, 6)));

const layers = [16, 32, 48].map(size => ({
  size, png: render(size === 16 ? favicon : svg(120, 120, tile(25, 6)), size),
}));
const header = Buffer.alloc(6 + 16 * layers.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(layers.length, 4);
let offset = header.length;
layers.forEach(({ size, png }, i) => {
  const p = 6 + i * 16;
  header[p] = header[p + 1] = size;
  header.writeUInt16LE(1, p + 4);
  header.writeUInt16LE(32, p + 6);
  header.writeUInt32LE(png.length, p + 8);
  header.writeUInt32LE(offset, p + 12);
  offset += png.length;
  writeFileSync(`${out}/web/favicon-${size}.png`, png);
});
writeFileSync('public/favicon.ico', Buffer.concat([header, ...layers.map(layer => layer.png)]));

for (const name of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest']) {
  copyFileSync(`public/${name}`, `${out}/web/${name}`);
}

const proof = svg(1200, 512, `
  <rect width="1200" height="512" fill="#fdfbf7"/>
  <rect width="1200" height="302" fill="#090e20"/>
  <g transform="translate(145 55) scale(1.6)">${lockup(themes.dark)}</g>
  <g transform="translate(78 350) scale(.95)">${lockup(themes.light)}</g>
  <path d="M703 350V464" stroke="#cdd3df"/>
  <g transform="translate(792 347)">${tile(25, 6)}</g>
  <g transform="translate(959 383) scale(.4)">${tile(25, 6)}</g>
  <g transform="translate(1050 391) scale(.2666667)">${tile(25, 6)}</g>
  <g transform="translate(1125 399)">${tiny}</g>`);
writeFileSync(`${out}/preview.png`, render(proof, 1200));
