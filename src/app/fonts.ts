import localFont from 'next/font/local';

/**
 * Fonts are self-hosted from the Fontsource packages (SIL Open Font Licence),
 * so builds work offline and no request goes to a third-party font service.
 */

/** Display: Archivo, a grotesque with a width axis. Headings use ~112% width. */
export const archivo = localFont({
  src: '../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
});

/** Body: Atkinson Hyperlegible Next, designed for legibility at reading sizes. */
export const atkinson = localFont({
  src: '../../node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
  variable: '--font-atkinson',
  weight: '200 800',
  style: 'normal',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
});
