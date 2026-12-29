import { addImports, defineNuxtModule } from '@nuxt/kit';

export default defineNuxtModule({
  setup() {
    addImports([
      'camelToKebab',
      'createProvider',
      'formatNumber',
      'throwify',
      'throwifyAnyEither',
    ].map(name => ({ from: '@workspace/utils', name })));
  },
});
