import { parseLaunchParamsQuery } from '@tma.js/sdk-vue';

export interface HashLaunchParams {
  /**
   * Launch parameters in their original (raw) form.
   */
  raw: string;
  /**
   * Parsed launch parameters.
   */
  parsed: ReturnType<typeof parseLaunchParamsQuery>;
  /**
   * Raw init data (tgWebAppData). Empty string if missing.
   */
  initDataRaw: string;
}

function tryParse(raw: string | null | undefined): HashLaunchParams | undefined {
  if (!raw) {
    return;
  }
  try {
    return {
      initDataRaw: new URLSearchParams(raw).get('tgWebAppData') || '',
      parsed: parseLaunchParamsQuery(raw),
      raw,
    };
  } catch {
    return;
  }
}

/**
 * Retrieves launch parameters from `window.location.hash`.
 *
 * Unlike `retrieveLaunchParams` from `@tma.js/sdk-vue`, this function never uses
 * `performance.getEntriesByType('navigation')`, which may contain stale values in some Telegram
 * clients.
 *
 * IMPORTANT: it must be called before the router performs its initial navigation. During the
 * initial navigation vue-router decodes the hash and writes it back to the URL without re-encoding
 * it, which breaks nested encoded values like `tgWebAppData`.
 *
 * @throws {Error} Launch parameters are missing or invalid.
 */
export function retrieveLaunchParamsFromHash(): HashLaunchParams {
  const result = tryParse(window.location.hash.slice(1));
  if (result) {
    return result;
  }
  throw new Error('Unable to retrieve launch parameters from window.location.hash');
}
