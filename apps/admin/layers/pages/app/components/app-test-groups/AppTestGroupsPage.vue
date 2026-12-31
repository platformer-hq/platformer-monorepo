<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      create: 'Create test group',
      footer: 'Test groups are collections of users for specific platforms, each assigned a unique URL for the app.',
      learnMore: 'Learn more',
      popup: {
        message: 'You\'ve reached your test groups limit for this application.',
      },
      testGroup: {
        disabled: 'Disabled',
        enabled: 'Enabled',
        noTitle: '(empty title)',
        platforms: '{count} platforms | {count} platform | {count} platforms',
        users: '{count} users | {count} user | {count} users',
      },
      title: 'Test groups',
    },
    ru: {
      create: 'Создать тестовую группу',
      footer: 'Тестовые группы – коллекции пользователей на конкретных платформах, каждой из которых присвоена своя ссылка на приложение.',
      learnMore: 'Подробнее',
      popup: {
        message: 'Вы достигли лимита тестовых групп для данного приложения.',
      },
      testGroup: {
        disabled: 'Отключена',
        enabled: 'Включена',
        noTitle: '(названия нет)',
        platforms: '{count} платформ | {count} платформа | {count} платформы | {count} платформ',
        users: '{count} пользователей | {count} пользователь | {count} пользователя | {count} пользователей',
      },
      title: 'Тестовые группы',
    },
  },
});

const query = useAppTestGroupsPageQueryMeta();
const navigateToAppTestGroupPage = useNavigateToAppTestGroupPage();
const { data } = useQuery(() => query.options(props.appId));
const hadInitialData = !!data.value;

const readonly = computed(() => !data.value || !isEditorRole(data.value.currentUserRole));
const canCreate = computed(() => !!data.value && !readonly.value);
const handleCreate = async () => {
  if (!data.value) {
    return;
  }
  const { maxTestGroupsCount } = data.value;
  if (typeof maxTestGroupsCount === 'number' && data.value.testGroups.length >= maxTestGroupsCount) {
    await popup.show({ message: t('popup.message') });
    return;
  }
  navigateToAppTestGroupPage({ appId: props.appId });
};

watch(() => data.value?.testGroups, testGroups => {
  if (testGroups?.length) {
    preloadAppTestGroupPage({ appId: props.appId });
  }
});

preloadAppTestGroupPage({ appId: props.appId });
preloadAppPage({ appId: props.appId });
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
                ({{ data.testGroups.length }} / {{ data.maxTestGroupsCount ?? '∞' }})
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
                v-for="(itemOrWidth, idx) in data?.testGroups || [210, 180, 160]"
                :key="hadInitialData && typeof itemOrWidth === 'object'
                  ? itemOrWidth.id
                  : idx"
              >
                <ListItemButton
                  large
                  :active="typeof itemOrWidth === 'object'"
                  :disabled="typeof itemOrWidth !== 'object'"
                  @click="typeof itemOrWidth === 'object' && navigateToAppTestGroupPage({
                  appId,
                  testGroupId: itemOrWidth.id,
                  enabled: itemOrWidth.enabled,
                  title: itemOrWidth.title,
                })"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      <template v-if="typeof itemOrWidth === 'object'">
                        {{ itemOrWidth.title || t('testGroup.noTitle') }}
                      </template>
                      <TextShimmerBox v-else :width="itemOrWidth"/>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #bodyLeftSubtitle>
                    <ListItemBodyLeftSubtitle>
                      <template v-if="typeof itemOrWidth === 'object'">
                        {{ t('testGroup.platforms', { count: itemOrWidth.platformsCount }) }} ·
                        {{ t('testGroup.users', { count: itemOrWidth.usersCount }) }}
                      </template>
                      <TextShimmerBox v-else :width="itemOrWidth / 2"/>
                    </ListItemBodyLeftSubtitle>
                  </template>
                  <template #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightLabel>
                        <template v-if="typeof itemOrWidth === 'object'">
                          {{ itemOrWidth.enabled
                            ? t('testGroup.enabled')
                            : t('testGroup.disabled') }}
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
              <ExternalLink href="https://docs.mini-apps.store/test-groups">
                {{ t('learnMore') }}
              </ExternalLink>
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
