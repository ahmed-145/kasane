import { paletteContrast } from '@/lib/paletteContrast';

export default function PaletteContrast({ colors }: { colors: { hex: string }[] }) {
  const report = paletteContrast(colors.map(color => color.hex));
  if (!report) return null;
  const { worst, worstText } = report;

  return (
    <p className="desc-text text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>
      Lowest contrast · {worst.foreground} / {worst.background} · {worst.ratio.toFixed(2)}:1
      {!report.passesAA && (
        <span className="block">
          Below WCAG AA for normal text on {worstText.role} · {worstText.foreground} / {worstText.background}
          {' '}(&lt;4.5:1)
        </span>
      )}
    </p>
  );
}
