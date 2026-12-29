<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

import { useAppsPageQueryMeta } from './composables/useAppsPageQueryMeta';

const { data, isPending } = useQuery(useAppsPageQueryMeta().options);
const platform = useTmaPlatform();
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
const managedAppsTransition = createReversibleTransition({
  animatedProperties: {
    opacity: [0, 1],
    transform: ['scale(0.95)', 'scale(1)'],
  },
  animationOptions: {
    duration: 300,
    easing: 'ease-out',
  },
});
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
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('ownedApps.title') }}
              <template v-if="apps && data">
                ({{ apps.owned.length }} / {{ data.maxOwnedAppsCount ?? '∞' }})
              </template>
              <TextShimmerBox
                v-else
                as="span"
                display="inline-block"
                :width="40"
                margin="0 0 0 5px"
              />
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem
              :variant="isPending ? 'placeholder' : 'accent'"
              :clickable="!isPending"
              @click="handleCreateClick"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('ownedApps.create') }}
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
            <UseListItemTransition v-slot="transition">
              <TransitionGroup v-bind="transition" :css="false">
                <AutoListItem
                  v-for="(appOrWidth, idx) in apps?.owned || ['40%', '70%', '60%']"
                  :key="hasInitialData
                    ? typeof appOrWidth === 'object'
                      ? appOrWidth.id
                      : idx
                    : idx"
                  :clickable="typeof appOrWidth === 'object'"
                  @click="typeof appOrWidth === 'object' && navigateToAppPage({ appId: appOrWidth.id })"
                >
                  <template #bodyLeftLabel>
                    <AutoListItemBodyLeftLabel :max-lines="1">
                      <template v-if="typeof appOrWidth === 'object'">
                        {{ appOrWidth.title }}
                      </template>
                      <TextShimmerBox v-else :width="appOrWidth"/>
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template v-if="typeof appOrWidth === 'object'" #bodyRight>
                    <AutoListItemBodyRight>
                      <AutoListItemBodyRightLabel v-if="appOrWidth?.isPublic">
                        {{ t('app.privacy.public') }}
                      </AutoListItemBodyRightLabel>
                      <AutoListItemBodyRightChevron v-if="platform.isMappedIos"/>
                    </AutoListItemBodyRight>
                  </template>
                </AutoListItem>
              </TransitionGroup>
            </UseListItemTransition>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('ownedApps.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <Transition v-bind="managedAppsTransition" :css="false">
          <AutoSection
            v-if="apps?.managed.length"
            list-bg-color="section-bg"
            :style="{marginTop: '16px'}"
          >
            <template #header>
              <AutoSectionHeader>
                {{ t('managedApps.title') }}
              </AutoSectionHeader>
            </template>
            <AutoList>
              <UseListItemTransition v-slot="transition">
                <TransitionGroup v-bind="transition" :css="false">
                  <AutoListItem
                    v-for="app in apps.managed"
                    :key="app.id"
                    clickable
                    @click="navigateToAppPage({ appId: app.id })"
                  >
                    <template #bodyLeftLabel>
                      <AutoListItemBodyLeftLabel :max-lines="1">
                        {{ app.title }}
                      </AutoListItemBodyLeftLabel>
                    </template>
                    <template #bodyRight>
                      <AutoListItemBodyRight>
                        <AutoListItemBodyRightLabel>
                          {{ t(app.role === 'admin' ? 'app.role.admin' : 'app.role.member') }}
                        </AutoListItemBodyRightLabel>
                        <AutoListItemBodyRightChevron v-if="platform.isMappedIos"/>
                      </AutoListItemBodyRight>
                    </template>
                  </AutoListItem>
                </TransitionGroup>
              </UseListItemTransition>
            </AutoList>
            <template #footer>
              <AutoSectionFooter>
                {{ t('managedApps.footer') }}
              </AutoSectionFooter>
            </template>
          </AutoSection>
        </Transition>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
