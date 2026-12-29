// import { defineVitestProject } from '@nuxt/test-utils/config';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          environment: 'happy-dom',
          include: ['layers/**/*.{test,spec}.ts'],
          name: 'unit',
        },
      },
      // {
      //   test: {
      //     name: 'e2e',
      //     include: ['test/e2e/*.{test,spec}.ts'],
      //     environment: 'node',
      //   },
      // },
      // await defineVitestProject({
      //   test: {
      //     name: 'nuxt',
      //     include: ['test/nuxt/*.{test,spec}.ts'],
      //     environment: 'nuxt',
      //   },
      // }),
    ],
  },
});
