import { palette, eye, letters, cursor } from '../src/brand.ts';

const { white, ink, cobalt, cyan } = palette;
export const themes = {
  light: { type: ink, accent: cobalt },
  dark: { type: white, accent: cyan },
  black: { type: '#000', accent: '#000' },
  white: { type: '#fff', accent: '#fff' },
};

export const badge = ({ type, accent }) => `
  <g transform="translate(60 60) scale(1.6666667) translate(-36 -32)">
    <g fill="${type}">
      <path d="${eye.bracket}"/>
      <path transform="rotate(180 36 32)" d="${eye.bracket}"/>
    </g>
    <g fill="${accent}">
      <path fill-rule="evenodd" d="${eye.iris}"/>
      <path d="${eye.slash}"/>
    </g>
  </g>`;

export const signature = ({ type, accent }) => `
  <g fill="${type}" fill-rule="evenodd">
    ${letters.map(([x, d]) => `<path transform="translate(${x} 0)" d="${d}"/>`).join('\n    ')}
    <path fill="${accent}" d="${cursor}"/>
  </g>`;

export const lockup = (theme) => `
  ${badge(theme)}
  <g transform="translate(150 24) scale(2)">${signature(theme)}</g>`;
