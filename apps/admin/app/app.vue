<script setup lang="ts">
import { ApiGraphQLResponseError } from '@workspace/api';

const apiStore = useApiStore();

if (import.meta.client) {
  const { data: response } = useQuery({
    ...useAuthenticateQueryOptions(),
    retry(_, error) {
      return !ApiGraphQLResponseError.is(error) || !error.hasErrorWithCode('ERR_INIT_DATA_INVALID');
    },
    staleTime: 0,
  });

  watch(response, data => {
    if (data) {
      apiStore.setToken({ expiresAt: data.expiresAt, token: data.token });
    }
  }, { immediate: true });

  if (!isPageReload()) {
    await navigateToHomePage({ replace: true });
  }
}
</script>

<template>
  <Head>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1, user-scalable=no"
    >
  </Head>
  <ClientOnly>
    <NavigationStateProvider>
      <AppInitializer>
        <!-- The static key keeps PageTransition mounted, so it's able to swap the pages. -->
        <NuxtPage v-if="apiStore.token" v-slot="{ Component, route }" page-key="static">
          <PageTransition>
            <component :is="Component" :key="route.path"/>
          </PageTransition>
        </NuxtPage>
        <ToastHost/>
      </AppInitializer>
    </NavigationStateProvider>
  </ClientOnly>
</template>
