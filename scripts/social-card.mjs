// Optional, only needed when updating public/og-image.png. Requires librsvg.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { lockup, themes } from './logo.mjs';

const illustration = readFileSync('public/images/galata-day.webp').toString('base64');
const input = readFileSync('scripts/social-card.svg', 'utf8')
  .replace('<!--wordmark-->', lockup(themes.light))
  .replace('galata-day.webp', 'data:image/webp;base64,' + illustration);

execFileSync('rsvg-convert', ['-o', 'public/og-image.png'], { input });
