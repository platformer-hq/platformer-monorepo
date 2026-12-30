import tailwindcss from '@tailwindcss/vite';
import { createCssModuleScopedName } from '@workspace/vite-plugins';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import path from 'node:path';
import * as v from 'valibot';
import svgLoader from 'vite-svg-loader';

const componentsIgnore = ['**/_/**', '**/_*'];

const env = v.parse(
  v.looseObject({
    API_PROXY_BASE_URL: v.optional(
      v.pipe(v.string(), v.nonEmpty()),
      'https://mini-apps.store',
    ),
  }),
  process.env,
);

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

function higherPriorityComponents(componentsPath: string, options: {
  pathPrefix?: boolean;
  pattern?: string;
  extensions?: string[];
} = {}) {
  return {
    extensions: options.pattern
      ? undefined
      : options.extensions || ['.vue'],
    ignore: componentsIgnore,
    path: componentsPath,
    pathPrefix: options.pathPrefix || false,
    pattern: options.pattern,
    priority: 100,
  };
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  $development: {
    vite: {
      css: {
        modules: {
          generateScopedName: createCssModuleScopedName({
            rootDir: resolve('../..'),
            withComponentName: true,
          }),
        },
      },
    },
  },
  $production: {
    vite: {
      css: {
        modules: {
          generateScopedName: createCssModuleScopedName({
            rootDir: resolve('../..'),
            withComponentName: false,
          }),
        },
      },
    },
  },
  alias: {
    '@': resolve('app'),
  },
  app: {
    head: {
      link: [
        { href: 'https://fonts.googleapis.com', rel: 'preconnect' },
        { crossorigin: '', href: 'https://fonts.gstatic.com', rel: 'preconnect' },
        { href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@100..900&display=swap', rel: 'stylesheet' },
      ],
    },
    rootTag: 'main',
  },
  appId: 'admin-panel',
  compatibilityDate: '2025-07-15',
  components: [higherPriorityComponents(resolve('app/components'))],
  css: [resolve('app/assets/css/main.css'), resolve('app/assets/global.scss')],
  devtools: { enabled: true },
  experimental: {
    // This disables loading _payload.json file between navigations. This
    // file is only used when you have the server side.
    payloadExtraction: false,
  },
  extends: ['@workspace-layers/ui-kit', '@workspace-layers/scss'],
  i18n: {
    bundle: {
      // Disables lazy loading of locale files. We are disabling it because all our
      // translations are locally defined in components, so lazy loaded translation
      // files are always empty.
      runtimeOnly: true,
    },
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en-US', name: 'English' },
      { code: 'ru', language: 'ru-RU', name: 'Russian' },
    ],
    strategy: 'no_prefix',
  },
  modules: [
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@pinia/colada-nuxt',
    // '@sentry/nuxt/module'
  ],
  postcss: {
    plugins: {
      autoprefixer: {},
      cssnano: {},
    },
  },
  routeRules: {
    '/**': {
      prerender: true,
    },
  },
  typescript: {
    appTsConfig: {
      vueCompilerOptions: {
        // Type checking fails on template tags that resolve to no known component.
        checkUnknownComponents: true,
      },
    },
    // Type checking runs on `nuxt build` only, so it doesn't slow down `nuxt dev`.
    typeCheck: 'build',
  },
  vite: {
    build: {
      // Resolved from .browserslistrc.
      target: browserslistToEsbuild(undefined, { path: import.meta.dirname }),
    },
    optimizeDeps: {
      include: [
        '@tma.js/init-data',
        '@tma.js/sdk-vue',
        'eruda',
        '@vueuse/core',
        'graphql-request',
        'valibot',
      ],
    },
    plugins: [
      tailwindcss(),
      svgLoader({
        defaultImport: 'url',
      }),
    ],
    server: {
      proxy: {
        '/api/gql': {
          changeOrigin: true,
          target: env.API_PROXY_BASE_URL,
        },
      },
    },
  },
});
