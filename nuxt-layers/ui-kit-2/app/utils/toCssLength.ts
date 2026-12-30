/**
 * Converts a length to a CSS value: numbers are treated as pixels, strings are kept as is.
 */
export function toCssLength(value: number | string | undefined): string | undefined {
  return typeof value === 'number' ? `${value}px` : value;
}
