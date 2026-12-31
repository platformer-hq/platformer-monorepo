<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      create: 'Create function',
      footer: 'Functions run on Platformer\'s servers and can be called by your mini application. Results are returned to your app.',
      function: {
        disabled: 'Disabled',
        enabled: 'Enabled',
      },
      limitPopup: {
        message: 'You\'ve reached your functions limit for this application.',
      },
      title: 'Functions',
    },
    ru: {
      create: 'Создать функцию',
      footer: 'Функции запускаются на серверах Платформер и могут быть вызваны Вашим мини-приложением. Результат будет возвращен приложению.',
      function: {
        disabled: 'Отключена',
        enabled: 'Включена',
      },
      limitPopup: {
        message: 'Вы достигли лимита функций для данного приложения.',
      },
      title: 'Функции',
    },
  },
});

const { options } = useAppFunctionsPageQueryMeta();
const { data } = useQuery(() => options(props.appId));
const hadInitialData = !!data.value;

const readonly = computed(() => !data.value || !isEditorRole(data.value.currentUserRole));
const canCreate = computed(() => !!data.value && !readonly.value);
const handleCreate = async () => {
  if (!data.value) {
    return;
  }
  const { maxFunctionsCount: maxStoredFunctionsCount } = data.value;
  if (
    typeof maxStoredFunctionsCount === 'number'
    && data.value.functions.length >= maxStoredFunctionsCount
  ) {
    await popup.show({ message: t('limitPopup.message') });
    return;
  }
  navigateToAppFunctionPage({ appId: props.appId });
};

watch(() => data.value?.functions, storedFunctions => {
  storedFunctions?.forEach(fn => {
    preloadAppFunctionPage({ appId: props.appId, fnId: fn.id });
  });
});

preloadAppPage({ appId: props.appId });
preloadAppFunctionPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title') }}
              <template v-if="data">
                ({{ data.functions.length }} / {{ data.maxFunctionsCount ?? '∞' }})
              </template>
              <TextShimmerBox v-else class="ml-[5px]" :width="40"/>
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemButton
                :active="canCreate"
                :disabled="!canCreate"
                :color="canCreate ? 'link' : 'subtitle-text'"
                @click="handleCreate"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('create') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
            <ListItemTransitionGroup>
              <ListItem
                v-for="(itemOrWidth, idx) in data?.functions || [210, 180, 160]"
                :key="hadInitialData && typeof itemOrWidth === 'object'
                  ? itemOrWidth.id
                  : idx"
              >
                <ListItemButton
                  :active="typeof itemOrWidth === 'object'"
                  :disabled="typeof itemOrWidth !== 'object'"
                  @click="typeof itemOrWidth === 'object' && navigateToAppFunctionPage({
                  appId,
                  fnId: itemOrWidth.id,
                })"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      <template v-if="typeof itemOrWidth === 'object'">
                        {{ itemOrWidth.name }}
                      </template>
                      <TextShimmerBox v-else :width="itemOrWidth"/>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightLabel>
                        <template v-if="typeof itemOrWidth === 'object'">
                          {{ itemOrWidth.enabled
                            ? t('function.enabled')
                            : t('function.disabled') }}
                        </template>
                        <TextShimmerBox v-else :width="80"/>
                      </ListItemBodyRightLabel>
                      <ListItemBodyRightChevron v-if="typeof itemOrWidth === 'object'"/>
                    </ListItemBodyRight>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
