/**
 * Theme parameters keys known at the moment. `keyof ThemeParams` from the SDK can't be used
 * instead, as it accepts any string.
 */
export type KnownThemeParamsKey =
  | 'accent_text_color'
  | 'bg_color'
  | 'bottom_bar_bg_color'
  | 'button_color'
  | 'button_text_color'
  | 'destructive_text_color'
  | 'header_bg_color'
  | 'hint_color'
  | 'link_color'
  | 'secondary_bg_color'
  | 'section_bg_color'
  | 'section_header_text_color'
  | 'section_separator_color'
  | 'subtitle_text_color'
  | 'text_color';
