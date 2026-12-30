import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'scss',
  },
  alias: {
    '~scss': resolve('app'),
  },
  css: [resolve('app/assets/effects.css'), resolve('app/assets/safe-area-insets.css')],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Every style block and stylesheet gets each module under its own namespace:
          // `motion.reduced`, `insets.$bottom`… Only files loaded with `@use` have to use the
          // modules on their own.
          additionalData: ['a11y', 'effects', 'insets', 'mixins', 'motion', 'platform', 'theme']
            .map(module => `@use "~scss/${module}";`)
            .join(''),
        },
      },
    },
  },
});
