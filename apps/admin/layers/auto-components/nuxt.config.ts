import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'auto-components',
  },
  alias: {
    '~auto-components': resolve('app'),
  },
  components: [
    {
      extensions: ['.vue', '.ts'],
      // Private helpers (`_components/`, `_Foo.vue`) stay local to their folder.
      ignore: ['**/_/**', '**/_*'],
      path: resolve('app/components'),
      pathPrefix: false,
    },
  ],
});
