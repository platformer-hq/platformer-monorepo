<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

import { useAppsPageQueryMeta } from './composables/useAppsPageQueryMeta';

const { data, isPending } = useQuery(useAppsPageQueryMeta().options);
const { t } = useI18n({
  messages: {
    en: {
      app: {
        privacy: {
          public: 'Public',
        },
        role: {
          admin: 'Admin',
          member: 'Member',
        },
      },
      managedApps: {
        footer: 'Applications you have access to as a manager',
        title: 'Managed applications',
      },
      ownedApps: {
        create: 'Create application',
        footer: 'Applications owned by you',
        title: 'Your applications',
      },
      popup: {
        limitReached: {
          message: 'You can\'t create more applications as the limit was reached',
        },
      },
    },
    ru: {
      app: {
        privacy: {
          public: 'Публичное',
        },
        role: {
          admin: 'Админ',
          member: 'Менеджер',
        },
      },
      managedApps: {
        footer: 'Приложения, к которым Вы имеете доступ, будучи их менеджером',
        title: 'Управляемые приложения',
      },
      ownedApps: {
        create: 'Создать приложение',
        footer: 'Приложения, которые принадлежат Вам',
        title: 'Ваши приложения',
      },
      popup: {
        limitReached: {
          message: 'Вы не можете создать приложение, так как достигли лимита',
        },
      },
    },
  },
});
const apps = computed(() => {
  if (!data.value) {
    return;
  }
  interface App {
    id: number;
    title: string;
    isPublic: boolean;
    role: 'owner' | 'admin' | 'member';
  }
  return [...data.value.apps]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .reduce((acc, app) => {
      acc[app.role === 'owner' ? 'owned' : 'managed'].push(app);
      return acc;
    }, {
      managed: [] as App[],
      owned: [] as App[],
    });
});
const canCreate = computed(() => {
  if (!apps.value || !data.value) {
    return false;
  }
  const { maxOwnedAppsCount } = data.value;
  return maxOwnedAppsCount === undefined || apps.value.owned.length < maxOwnedAppsCount;
});

const hasInitialData = !!apps.value;
const handleCreateClick = async () => {
  if (!canCreate.value) {
    await popup.show({ message: t('popup.limitReached.message') });
  } else {
    navigateToCreateAppPage();
  }
};

watch(canCreate, value => {
  if (value) {
    preloadCreateAppPage();
  }
});
watch(apps, apps => {
  const mergedApps = [...apps?.owned || [], ...apps?.managed || []];
  mergedApps.forEach(app => {
    preloadAppPage({ appId: app.id });
  });
});

preloadHomePage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('ownedApps.title') }}
              <template v-if="apps && data">
                ({{ apps.owned.length }} / {{ data.maxOwnedAppsCount ?? '∞' }})
              </template>
              <TextShimmerBox v-else class="ml-[5px]" :width="40"/>
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemButton
                :color="isPending ? 'subtitle-text' : 'link'"
                :active="!isPending"
                :disabled="isPending"
                @click="handleCreateClick"
              >
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('ownedApps.create') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
            </ListItem>
            <ListItemTransitionGroup>
              <ListItem
                v-for="(appOrWidth, idx) in apps?.owned || ['40%', '70%', '60%']"
                :key="hasInitialData
                  ? typeof appOrWidth === 'object'
                    ? appOrWidth.id
                    : idx
                  : idx"
              >
                <ListItemButton
                  :active="typeof appOrWidth === 'object'"
                  :disabled="typeof appOrWidth !== 'object'"
                  @click="typeof appOrWidth === 'object' && navigateToAppPage({ appId: appOrWidth.id })"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel :max-lines="1">
                      <template v-if="typeof appOrWidth === 'object'">
                        {{ appOrWidth.title }}
                      </template>
                      <TextShimmerBox v-else :width="appOrWidth"/>
                    </ListItemBodyLeftLabel>
                  </template>
                  <template v-if="typeof appOrWidth === 'object'" #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightLabel v-if="appOrWidth?.isPublic">
                        {{ t('app.privacy.public') }}
                      </ListItemBodyRightLabel>
                      <ListItemBodyRightChevron/>
                    </ListItemBodyRight>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
          <template #footer>
            <SectionFooter>
              {{ t('ownedApps.footer') }}
            </SectionFooter>
          </template>
        </VSection>

        <ScaleTransition>
          <VSection
            v-if="apps?.managed.length"
            list-bg-color="section-bg"
            class="mt-4"
          >
            <template #header>
              <SectionHeader>
                {{ t('managedApps.title') }}
              </SectionHeader>
            </template>
            <VList>
              <ListItemTransitionGroup>
                <ListItem v-for="app in apps.managed" :key="app.id">
                  <ListItemLink :to="createAppPageNavParams({ appId: app.id })">
                    <template #bodyLeftLabel>
                      <ListItemBodyLeftLabel :max-lines="1">
                        {{ app.title }}
                      </ListItemBodyLeftLabel>
                    </template>
                    <template #bodyRight>
                      <ListItemBodyRight>
                        <ListItemBodyRightLabel>
                          {{ t(app.role === 'admin' ? 'app.role.admin' : 'app.role.member') }}
                        </ListItemBodyRightLabel>
                        <ListItemBodyRightChevron/>
                      </ListItemBodyRight>
                    </template>
                  </ListItemLink>
                </ListItem>
              </ListItemTransitionGroup>
            </VList>
            <template #footer>
              <SectionFooter>
                {{ t('managedApps.footer') }}
              </SectionFooter>
            </template>
          </VSection>
        </ScaleTransition>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
