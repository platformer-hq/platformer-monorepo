import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'api',
  },
  alias: {
    '~api': resolve('app'),
  },
  imports: {
    dirs: [
      resolve('app/stores/*.ts'),
    ],
  },
});
