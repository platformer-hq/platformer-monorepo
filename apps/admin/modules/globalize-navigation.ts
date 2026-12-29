import { addComponent, addImports, defineNuxtModule } from '@nuxt/kit';

export default defineNuxtModule({
  setup() {
    addImports([
      'isPageReload',
      'useParsedQuery',
      'useNavigationDirection',
    ].map(name => ({ from: '@workspace/navigation', name })));

    ['NavigationStateProvider'].forEach(name => {
      addComponent({ export: name, filePath: '@workspace/navigation', name });
    });
  },
});
