import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'ui-kit-2',
  },
  alias: {
    '~ui-kit-2': resolve('app'),
  },
  app: {
    head: {
      script: [
        {
          // Styles tell platforms apart by `data-platform`. It's set before the body is parsed, so
          // they apply from the first paint: prerendered markup is the same for all platforms.
          innerHTML: 'document.documentElement.dataset.platform='
            + '/iphone|ipad|ipod|macintosh/i.test(navigator.userAgent)?"apple":"common"',
          tagPriority: 'critical',
        },
      ],
      style: [
        {
          // Cascade layer order is set by the first stylesheet mentioning a layer. In dev a
          // component's stylesheet may come before Tailwind's, putting `components` before
          // `base`, so the order is declared ahead of all stylesheets. Sublayers hold base
          // components: the ones built on top of them live in `components` itself and win.
          innerHTML: [
            '@layer theme, base, components, utilities;',
            `@layer ${[
              'typography',
              'button-base',
              'rounded-panel',
              'shimmer-box',
              'page-content',
            ].map(name => `components.${name}`).join(', ')};`,
          ].join(''),
          tagPriority: 'critical',
        },
      ],
    },
  },
  components: [
    'components',
    'buttons/components',
    'images/components',
    'list/components',
    'page-paddings/components',
    'page-root/components',
    'page-transitions/components',
    'sections/components',
    'shimmers/components',
    'toasts/components',
    'typography/components',
  ].map(dir => ({
    extensions: ['.vue'],
    // Private helpers (`_components/`, `_Foo.vue`) stay local to their folder.
    ignore: ['**/_/**', '**/_*'],
    path: resolve('app', dir),
    pathPrefix: false,
  })),
  css: [resolve('app/assets/css/colors.css')],
  extends: ['../scss'],
  imports: {
    // `app/composables` is left out: press feedback is a detail of the components.
    dirs: [
      resolve('app/page-transitions/composables/use*.ts'),
      resolve('app/toasts/stores/use*.ts'),
      resolve('app/typography/composables/use*.ts'),
      resolve('app/utils/*.ts'),
    ],
  },
  modules: ['@pinia/nuxt'],
  typescript: {
    appTsConfig: {
      vueCompilerOptions: {
        // Type checking fails on template tags that resolve to no known component.
        checkUnknownComponents: true,
      },
    },
  },
});
