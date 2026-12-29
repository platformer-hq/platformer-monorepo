import { type PiniaColadaOptions, PiniaColadaQueryHooksPlugin } from '@pinia/colada';
import { PiniaColadaRetry } from '@pinia/colada-plugin-retry';

export default {
  plugins: [
    PiniaColadaRetry({ retry: 0 }),
    PiniaColadaQueryHooksPlugin({
      onError(error, entry) {
        console.error('Query failed:', { error, key: entry.key });
        // TODO: Add Sentry?
      },
    }),
  ],
} satisfies PiniaColadaOptions;
