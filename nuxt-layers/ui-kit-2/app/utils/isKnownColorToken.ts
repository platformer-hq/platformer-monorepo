/**
 * Color tokens. The CSS variable of a token is `--<token>-color`, see ../assets/css/colors.css.
 */
const colorTokens = [
  // Telegram theme.
  'accent-text',
  'bg',
  'bottom-bar-bg',
  'button',
  'button-text',
  'destructive-text',
  'header-bg',
  'hint',
  'link',
  'secondary-bg',
  'section-bg',
  'section-header-text',
  'section-separator',
  'subtitle-text',
  'text',
  // Design system.
  'button-confirm',
  'button-main-disabled',
  'quaternary-fill-bg',
  'secondary-accent',
  'secondary-fill-bg',
  'switch-mark',
  'tertiary-fill-bg',
  'text-main-disabled',
  'text-overlay',
  'toast-bg',
] as const;

export type KnownColorToken = (typeof colorTokens)[number];

export function isKnownColorToken(value: unknown): value is KnownColorToken {
  return (colorTokens as readonly unknown[]).includes(value);
}
