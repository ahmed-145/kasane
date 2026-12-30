import { AA_NORMAL, getContrastRatio } from './contrast';
import { assignPaletteRoles } from './paletteRoles';

export function paletteContrast(colors: string[]) {
  if (colors.length < 2) return null;

  const pair = (foreground: string, background: string) => ({
    foreground, background, ratio: getContrastRatio(foreground, background),
  });
  let worst = pair(colors[0], colors[1]);
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const candidate = pair(colors[i], colors[j]);
      if (candidate.ratio < worst.ratio) worst = candidate;
    }
  }

  const roles = assignPaletteRoles(colors);
  const textPairs = (['background', 'surface'] as const).map(role => ({
    role, ...pair(roles.text, roles[role]),
  }));
  const worstText = textPairs.reduce((a, b) => a.ratio <= b.ratio ? a : b);
  return { worst, worstText, passesAA: worstText.ratio >= AA_NORMAL };
}
