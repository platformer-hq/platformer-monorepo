import { type PiniaColadaOptions, PiniaColadaQueryHooksPlugin } from '@pinia/colada';

export default {
  plugins: [
    PiniaColadaQueryHooksPlugin({
      onError(error, entry) {
        console.error('Query failed:', { error, key: entry.key });
        // TODO: Add Sentry?
      },
    }),
  ],
} satisfies PiniaColadaOptions;
