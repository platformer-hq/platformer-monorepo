import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'cloud-storage',
  },
  alias: {
    '~cloud-storage': resolve('app'),
  },
});
