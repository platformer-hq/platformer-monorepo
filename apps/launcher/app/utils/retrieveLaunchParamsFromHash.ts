import { parseLaunchParams, type LaunchParams } from '@tma.js/sdk-vue';

export interface HashLaunchParams {
  /**
   * Launch parameters in their original (raw) form.
   */
  raw: string;
  /**
   * Parsed launch parameters.
   */
  parsed: LaunchParams;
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
      parsed: parseLaunchParams(raw),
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
 * The hash stays the same as Telegram passed it, because the router uses the memory history and
 * never writes to the URL (see `router.options.ts`).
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
