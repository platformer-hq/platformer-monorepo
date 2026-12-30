import tailwindcss from '@tailwindcss/vite';
import { createCssModuleScopedName, scriptUrlPlugin } from '@workspace/vite-plugins';
import browserslistToEsbuild from 'browserslist-to-esbuild';
import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

const componentsIgnore = ['**/_/**', '**/_*'];
const isDev = process.env.NODE_ENV === 'development';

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
      build: {
        rolldownOptions: {
          output: {
            minify: {
              compress: { dropDebugger: true },
            },
          },
          treeshake: {
            // Replaces `removeLoggers` of nuxt-security, which relies on esbuild options Vite 8 ignores.
            // Unlike `dropConsole` of the minifier, it keeps `console.error`: without it, failures
            // in production leave no trace.
            manualPureFunctions: ['console.debug', 'console.info', 'console.log', 'console.trace', 'console.warn'],
          },
        },
      },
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
    '~': resolve('app'),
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
  appId: 'launcher',
  compatibilityDate: '2025-07-15',
  components: [{
    extensions: ['.vue'],
    ignore: componentsIgnore,
    path: resolve('app/components'),
    pathPrefix: false,
    priority: 100,
  }],
  css: [
    resolve('app/assets/css/main.css'),
    resolve('app/assets/global.scss'),
  ],
  devtools: { enabled: true },
  experimental: {
    payloadExtraction: false,
  },
  extends: ['@workspace-layers/ui-kit-2'],
  i18n: {
    defaultLocale: 'en',
    locales: [
      { code: 'en', language: 'en-US', name: 'English' },
      { code: 'ru', language: 'ru-RU', name: 'Russian' },
    ],
    strategy: 'no_prefix',
  },
  modules: [
    '@nuxt/eslint',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
    '@pinia/colada-nuxt',
    'nuxt-security',
  ],
  nitro: {
    preset: 'netlify-static',
  },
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
  runtimeConfig: {
    public: {
      gqlApiBaseUrl: isDev ? '/api/gql' : 'https://mini-apps.store/api/gql',
    },
  },
  security: {
    headers: {
      // Default values here:
      // https://nuxt-security.vercel.app/headers/csp#strict-csp
      contentSecurityPolicy: {
        'connect-src': ['\'self\'', 'https://mini-apps.store'],
        'font-src': ['\'self\'', 'https://fonts.gstatic.com'],
        'frame-ancestors': ['https://web.telegram.org'],
        'img-src': ['\'self\'', 'data:', 'https://platformer-s3.s3.cloud.ru'],
        'script-src-attr': ["'none'"],
        'script-src-elem': [
          "'self'",
          "'unsafe-inline'",
          "'strict-dynamic'",
          "'nonce-{{nonce}}'",
        ],
        'style-src': [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
        ],
        'upgrade-insecure-requests': !isDev,
        'worker-src': ['\'self\'', 'blob:'],
      },
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: isDev ? false : 'same-origin',
      crossOriginResourcePolicy: 'same-site',
      originAgentCluster: isDev ? false : '?1',
    },
    removeLoggers: false,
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
    plugins: [
      tailwindcss(),
      scriptUrlPlugin(),
    ],
    server: {
      proxy: {
        '/api': {
          changeOrigin: true,
          // target: 'https://mini-apps.store',
          target: 'http://localhost:10000',
        },
      },
    },
  },
});
