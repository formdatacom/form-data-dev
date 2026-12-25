// Pixel glyphs shared by the site and the share templates.
export const GLYPHS = {
  avoid: ['#.....#', '##...##', '.##.##.', '..###..', '.##.##.', '##...##', '#.....#'],
  better: ['........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....'],
};
/** One SVG path made of unit squares. gap leaves space between pixels. */
export const glyphPath = (rows, gap = 0) =>
  rows.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${x + gap / 2} ${y + gap / 2}h${1 - gap}v${1 - gap}h-${1 - gap}z` : ''))).join('');
export const glyphSvg = (name, attributes = '') => {
  const rows = GLYPHS[name];
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" ${attributes} aria-hidden="true"><path fill="currentColor" d="${glyphPath(rows)}"/></svg>`;
};
