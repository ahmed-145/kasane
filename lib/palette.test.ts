import { expect, it } from 'vitest';
import { hexToHsl, hexToRgb } from './colors';
import { checkContrast, getContrastRatio } from './contrast';
import { assignPaletteRoles } from './paletteRoles';
import { paletteContrast } from './paletteContrast';

it.each(['#00aAfF', '00AAff'])('parses six-digit RGB %s', hex => {
  expect(hexToRgb(hex)).toEqual({ r: 0, g: 170, b: 255 });
});

it.each([
  ['#ff0000', 0, 100, 50],
  ['#00ff00', 120, 100, 50],
  ['#0000ff', 240, 100, 50],
  ['#808080', 0, 0, 50],
])('converts %s to HSL', (hex, h, s, l) => {
  expect(hexToHsl(hex)).toEqual({ h, s, l });
});

it.each([
  ['#000000', '#ffffff', 21, true],
  ['#808080', '#808080', 1, false],
  ['#ff0000', '#ffffff', 3.998477, false],
  ['#767676', '#ffffff', 4.542225, true],
  ['#777777', '#ffffff', 4.478089, false],
])('checks WCAG contrast for %s and %s', (a, b, ratio, aa) => {
  expect(getContrastRatio(a, b)).toBeCloseTo(ratio, 5);
  expect(getContrastRatio(b, a)).toBeCloseTo(ratio, 5);
  expect(checkContrast(a, b).aaSmall).toBe(aa);
});

it('assigns roles by luminance without reordering the source', () => {
  const colors = ['#ff0000', '#000000', '#ffffff', '#0000ff', '#00ff00'];
  const original = [...colors];
  expect(assignPaletteRoles(colors)).toEqual({
    background: '#ffffff', surface: '#00ff00', primary: '#ff0000',
    accent: '#0000ff', text: '#000000',
  });
  expect(colors).toEqual(original);
});

it('reports similar swatches without warning when text passes', () => {
  const report = paletteContrast(['#000000', '#ffffff', '#fefefe']);
  expect(report?.worst).toMatchObject({ foreground: '#ffffff', background: '#fefefe' });
  expect(report?.passesAA).toBe(true);
});

it('warns when only the surface fails normal-text AA', () => {
  const report = paletteContrast(['#ffffff', '#666666', '#000000']);
  expect(report?.worstText).toMatchObject({ role: 'surface', background: '#666666' });
  expect(report?.passesAA).toBe(false);
});

it('skips a single swatch', () => {
  expect(paletteContrast(['#ffffff'])).toBeNull();
});
