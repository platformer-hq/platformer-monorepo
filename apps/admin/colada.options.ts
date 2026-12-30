import { type PiniaColadaOptions, PiniaColadaQueryHooksPlugin } from '@pinia/colada';
import { PiniaColadaRetry } from '@pinia/colada-plugin-retry';

export default {
  plugins: [
    // Must precede PiniaColadaRetry, which resets the failed state before scheduling a retry.
    // Otherwise, `onError` is not called for the attempts to be retried.
    PiniaColadaQueryHooksPlugin({
      onError(error, entry) {
        console.error('Query failed:', { error, key: entry.key });
        // TODO: Add Sentry?
      },
    }),
    PiniaColadaRetry({
      // TODO: Disable retries for some specific certain errors.
      retry: 3,
    }),
  ],
} satisfies PiniaColadaOptions;
