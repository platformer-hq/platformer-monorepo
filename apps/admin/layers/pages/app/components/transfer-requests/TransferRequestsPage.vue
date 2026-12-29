<script setup lang="ts">
const { t } = useI18n({
  messages: {
    en: {
      empty: 'You have no app transfer requests',
      footer: 'A list of requests for applications sent to you by other users',
      request: {
        subtitle: 'From {name}',
      },
      title: 'App transfer requests',
    },
    ru: {
      empty: 'У Вас нет запросов на получение приложений',
      footer: 'Список запросов на получение приложений, отправленных Вам другими пользователями',
      request: {
        subtitle: 'От {name}',
      },
      title: 'Запросы на получение приложений',
    },
  },
});

const { data } = useQuery(useTransferRequestsPageQueryMeta().options);
const initialData = data.value;
const hasInitialData = !!initialData;

const items = computed(() => {
  if (!data.value) {
    return [210, 180, 160].map((width, idx) => ({ key: idx, kind: 'width' as const, width }));
  }
  if (!data.value.length) {
    return [{ key: initialData?.[0]?.id || 0, kind: 'empty' as const }];
  }
  return data.value.map((request, idx) => ({
    key: hasInitialData ? request.id : idx,
    kind: 'request' as const,
    request,
  }));
});

const createRequestNavOptions = (request: NonNullable<typeof data.value>[number]) => ({
  app: { id: request.app.id, title: request.app.title },
  requestId: request.id,
  sender: { id: request.from.id, name: request.from.name },
});

watch(items, requests => {
  if (requests[0]?.kind === 'request') {
    preloadTransferRequestPage(createRequestNavOptions(requests[0].request));
  }
});
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('title') }}
            </AutoSectionHeader>
          </template>
          <UseListItemTransition v-slot="transition">
            <TransitionGroup v-bind="transition" :css="false">
              <AutoListItem
                v-for="item in items"
                :key="item.key"
                :large="item.kind !== 'empty'"
                :clickable="item.kind === 'request'"
                @click="item.kind === 'request' && navigateToTransferRequestPage(
                  createRequestNavOptions(item.request),
                )"
              >
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    <template v-if="item.kind === 'request'">
                      {{ item.request.app.title }}
                      <ColorBox as="span" text="subtitle-text">
                        #{{ item.request.app.id }}
                      </ColorBox>
                    </template>
                    <TextShimmerBox v-else-if="item.kind === 'width'" :width="item.width"/>
                    <template v-else>
                      {{ t('empty') }}
                    </template>
                  </AutoListItemBodyLeftLabel>
                </template>
                <template v-if="item.kind !== 'empty'" #bodyLeftSubtitle>
                  <AutoListItemBodyLeftSubtitle :max-lines="1">
                    <template v-if="item.kind === 'request'">
                      {{ t('request.subtitle', {
                        name: `${item.request.from.name} #${item.request.from.id}`,
                      }) }}
                    </template>
                    <TextShimmerBox v-else-if="item.kind === 'width'" :width="item.width / 2"/>
                  </AutoListItemBodyLeftSubtitle>
                </template>
                <template v-if="item.kind === 'request'" #bodyRight>
                  <AutoListItemBodyRight>
                    <AutoListItemBodyRightChevron/>
                  </AutoListItemBodyRight>
                </template>
              </AutoListItem>
            </TransitionGroup>
          </UseListItemTransition>
          <template #footer>
            <AutoSectionFooter>
              {{ t('footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
