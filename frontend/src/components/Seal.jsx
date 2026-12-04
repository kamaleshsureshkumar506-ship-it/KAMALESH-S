export default function Seal({ size = 48, dark = false }) {
  const base = dark ? '#e07f2e' : '#132745';
  const ring = dark ? '#132745' : '#ef9c4e';
  const glyph = dark ? '#132745' : '#fdf6ee';
  const dot = dark ? '#132745' : '#ef9c4e';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill={base} />
      <circle cx="60" cy="60" r="47" fill="none" stroke={ring} strokeWidth="3" strokeDasharray="5 4" />
      <circle cx="60" cy="40" fill="rgba(255,255,255,0.08)" />
      <text x="60" y="82" textAnchor="middle" fontFamily="'Noto Serif Tamil', serif" fontWeight="700" fontSize="48" fill={glyph}>க</text>
      <circle cx="60" cy="20" r="3.6" fill={dot} />
      <circle cx="60" cy="100" r="3.6" fill={dot} />
      <circle cx="20" cy="60" r="3.6" fill={dot} />
      <circle cx="100" cy="60" r="3.6" fill={dot} />
    </svg>
  );
}
