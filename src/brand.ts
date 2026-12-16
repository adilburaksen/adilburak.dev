// The angled brackets frame the slashed zero from 0racLe.
// Draw the opposite half by rotating around the center of the eye at (36, 32).
export const eye = {
  bracket: 'M0 32Q17 10 36 10L31 16.5Q20 18 9 32L20.5 43.5 16.5 48.7Q8 43 0 32Z',
  iris: 'M36 17A15 15 0 1 0 36 47A15 15 0 1 0 36 17 M36 23A9 9 0 1 0 36 41A9 9 0 1 0 36 23Z',
  slash: 'M19 50.2 47 13.8H53L25 50.2Z',
};

// Outlined glyphs on a 36-unit grid. The leading character is a slashed zero.
export const letters = [
  [0, 'M0 7 7 0H24L31 7V29L24 36H7L0 29ZM7 9V22L20 6.5H9.5ZM24 14 11 29.5H21.5L24 27Z'],
  [36, 'M0 9H6.8V13L11 9H20V15.8H12L7 21V36H0Z'],
  [58, 'M2 9H21L27 15V36H20.5V33L17.5 36H5L0 31V24L5 19H20V17L18 15H2ZM7 26V29L8.5 30.5H16L20 26.5V24.5H8.5Z'],
  [90, 'M0 15L6 9H25V15.5H9L7 17.5V27.5L9 29.5H25V36H6L0 30Z'],
  [120, 'M0 0H7.5V29H27V36H0Z'],
  [150, 'M0 15L6 9H21L27 15V25H7V28L9 30H26V36H6L0 30ZM7 17V20H20V17L18 15H9Z'],
] as const;
export const cursor = 'M181 36L188 29H207L200 36Z';
export const palette = {
  ink: '#101930', white: '#f7fbff', cobalt: '#234ffc', cyan: '#69edff',
};
