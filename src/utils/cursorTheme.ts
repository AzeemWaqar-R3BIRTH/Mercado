export type CursorTheme = 'light' | 'dark';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function parseCssColor(raw: string): RgbColor | null {
  if (!raw || raw === 'transparent') return null;
  const rgbMatch = raw.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i,
  );
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: rgbMatch[4] === undefined ? 1 : Number(rgbMatch[4]),
    };
  }
  const hexMatch = raw.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    const full = hex.length === 3
      ? hex.split('').map((c) => c + c).join('')
      : hex;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
      a: 1,
    };
  }
  return null;
}

export function relativeLuminance(color: Pick<RgbColor, 'r' | 'g' | 'b'>): number {
  const toLinear = (channel: number): number => {
    const s = Math.max(0, Math.min(255, channel)) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(color.r);
  const g = toLinear(color.g);
  const b = toLinear(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function cursorThemeFromLuminance(luminance: number): CursorTheme {
  // On dark backgrounds (luminance < 0.36), use Gold (#FFCA28) cursor => 'dark' surface theme
  // On light backgrounds (luminance >= 0.36), use Obsidian (#121212) cursor => 'light' surface theme
  return luminance < 0.36 ? 'dark' : 'light';
}

export function pickCursorThemeFromStack(
  candidates: Array<{ explicitTheme?: string | null; backgroundColor?: string | null }>,
): CursorTheme {
  for (const item of candidates) {
    if (item.explicitTheme === 'dark' || item.explicitTheme === 'light') {
      return item.explicitTheme;
    }
    if (item.backgroundColor) {
      const parsed = parseCssColor(item.backgroundColor);
      if (parsed && parsed.a > 0.25) {
        return cursorThemeFromLuminance(relativeLuminance(parsed));
      }
    }
  }
  return 'light';
}

export const CURSOR_COLORS: Record<CursorTheme, { dot: string; ring: string }> = {
  light: {
    dot: '#121212',
    ring: 'rgba(18, 18, 18, 0.55)',
  },
  dark: {
    dot: '#FFCA28',
    ring: 'rgba(255, 202, 40, 0.78)',
  },
};
