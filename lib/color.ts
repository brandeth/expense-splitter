/** WCAG relative luminance of a #rrggbb color, or null if it isn't one. */
export function luminance(hex: string): number | null {
  const value = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(value)) return null;
  const channel = (offset: number) => {
    const c = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** WCAG contrast ratio between two #rrggbb colors (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a) ?? 0, luminance(b) ?? 0].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** The app's near-black ink and white, preferred in that order of fit. */
const INK = "#0a0d13";
const WHITE = "#ffffff";
const BLACK = "#000000";
const AA = 4.5;

/**
 * Text color for initials on a member's avatar color. Takes ink or white,
 * whichever contrasts more, as long as it reaches 4.5:1 (WCAG AA for small
 * text); for mid-tones where neither does (indigo #6366F1 is 4.35:1 with ink
 * and 4.47:1 with white), pure black. Unknown colors get ink.
 */
export function readableTextColor(background: string): string {
  if (luminance(background) === null) return INK;
  const best = contrastRatio(background, INK) >= contrastRatio(background, WHITE) ? INK : WHITE;
  if (contrastRatio(background, best) >= AA) return best;
  return contrastRatio(background, BLACK) > contrastRatio(background, best) ? BLACK : best;
}
