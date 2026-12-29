import path from 'node:path';

function resolve(...filePath: string[]) {
  return path.resolve(__dirname, ...filePath);
}

export default defineNuxtConfig({
  $meta: {
    name: 'i18n',
  },
  alias: {
    '~i18n': resolve('app'),
  },
});
