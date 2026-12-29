import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'ui-kit',
  },
  alias: {
    '~ui-kit': resolve('app'),
  },
  app: {
    head: {
      style: [
        {
          // Cascade layer order is set by the first stylesheet mentioning a layer. In dev a
          // component's stylesheet may come before Tailwind's, putting `components` before
          // `base`, so the order is declared ahead of all stylesheets. Sublayers hold base
          // components: the ones built on top of them live in `components` itself and win.
          innerHTML: [
            '@layer theme, base, components, utilities;',
            `@layer ${[
              'typography-base',
              'typography',
              'button-base',
              'button',
              'rounded-panel',
              'shimmer-box',
              'safe-area-insets',
              'page-transition',
            ].map(name => `components.${name}`).join(', ')};`,
          ].join(''),
          tagPriority: 'critical',
        },
      ],
    },
  },
  components: [
    {
      extensions: ['.vue'],
      // Private helpers (`_components/`, `_Foo.vue`) stay local to their folder.
      ignore: ['**/_/**', '**/_*'],
      path: resolve('app/components'),
      pathPrefix: false,
    },
  ],
  css: [resolve('app/assets/css/colors.css'), resolve('app/assets/global.scss')],
  extends: ['../scss'],
  imports: {
    dirs: [
      resolve('app/components/*/utils/*.ts'),
      resolve('app/components/*/*/utils/*.ts'),
      resolve('app/components/*/composables/*.ts'),
      resolve('app/composables/use*/use*.ts'),
      resolve('app/utils/*/*.ts'),
    ],
  },
  modules: ['@pinia/nuxt'],
});
