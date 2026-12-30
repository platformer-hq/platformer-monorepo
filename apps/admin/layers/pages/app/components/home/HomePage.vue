<script setup lang="ts">
import {
  IconApps30,
  IconLockFill28,
  IconPersonHanshakeFill28,
  IconTrades30,
  IconUserCircleFill28,
} from '@workspace/icons';
import { Result } from '@workspace/result';

import { HomePageDataDocument } from './operations';

const request = useMakeApiGqlRequest();
const { data, isPending } = useQuery(withQueryEvents({
  key: [HomePageDataDocument],
  async query() {
    const { currentUser } = Result.unwrap(await request(HomePageDataDocument, {}));
    return {
      invitesCount: currentUser.managementInvites.length,
      transferRequestsCount: currentUser.appTransferRequests.length,
    };
  },
}, {
  managementInviteResponded(_, query) {
    query.invalidate();
  },
  transferRequestResponded(_, query) {
    query.invalidate();
  },
}));
const { t } = useI18n({
  messages: {
    en: {
      account: 'Account',
      apps: 'Applications',
      invites: 'Management Invites',
      privacy: 'Privacy and Security',
      transferRequests: 'App Transfer Requests',
    },
    ru: {
      account: 'Аккаунт',
      apps: 'Приложения',
      invites: 'Приглашения на управление',
      privacy: 'Приватность и безопасность',
      transferRequests: 'Трансферы приложений',
    },
  },
});
const platform = useTmaPlatform();

const createIconComponent = <C extends Component>(component: C) => ({
  component,
  kind: 'component' as const,
});
const createCustomIconComponent = <C extends Component>(
  component: C,
  size: number,
  bgColor: ColorReferenceAnyColor,
) => ({
  bgColor,
  component,
  kind: 'custom' as const,
  size,
});
const sections = computed(() => {
  return [
    [{
      icon: createIconComponent(IconApps30),
      navigate: navigateToAppsPage,
      title: t('apps'),
    }, {
      count: data.value?.invitesCount,
      hasCounter: true,
      icon: createCustomIconComponent(IconPersonHanshakeFill28, 20, '#FF9500'),
      navigate: navigateToManagementInvitesPage,
      title: t('invites'),
    }, {
      count: data.value?.transferRequestsCount,
      hasCounter: true,
      icon: createIconComponent(IconTrades30),
      navigate: navigateToTransferRequestsPage,
      title: t('transferRequests'),
    }],
    [{
      icon: createCustomIconComponent(IconUserCircleFill28, 24, '#FF3B30'),
      navigate: navigateToAccountPage,
      title: t('account'),
    }, {
      icon: createCustomIconComponent(IconLockFill28, 24, '#8E8E93'),
      navigate: navigateToPrivacyPage,
      title: t('privacy'),
    }],
  ] as const;
});

preloadAppsPage();
preloadManagementInvitesPage();
preloadTransferRequestsPage();
preloadAccountPage();
preloadPrivacyPage();
</script>

<template>
  <PageRoot colors="secondary-bg" :back="false">
    <PageContent>
      <PagePaddings>
        <AutoSection
          v-for="(section, sectionIdx) in sections"
          :key="sectionIdx"
          :style="sectionIdx > 0 ? {marginTop: '16px'} : undefined"
          list-bg-color="section-bg"
        >
          <AutoList>
            <AutoListItem
              v-for="item in section"
              :key="item.title"
              clickable
              @click="item.navigate()"
            >
              <template #left>
                <AutoListItemLeft>
                  <AutoListItemLeftIcon pad-left>
                    <AutoListItemLeftIconElement
                      rounded
                      :style="item.icon.kind === 'custom' ? {
                        background: colorReference(item.icon.bgColor) || undefined,
                        color: 'white',
                      } : undefined"
                    >
                      <component
                        :is="item.icon.component"
                        :size="item.icon.kind === 'custom' ? item.icon.size : undefined"
                      />
                    </AutoListItemLeftIconElement>
                  </AutoListItemLeftIcon>
                </AutoListItemLeft>
              </template>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel :max-lines="1">
                  {{ item.title }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyRight>
                <AutoListItemBodyRight>
                  <ShimmerBox
                    v-if="'hasCounter' in item && item.count === undefined && isPending"
                    :width="24"
                    :height="24"
                    rounded
                  />
                  <AutoListItemBodyRightBadge v-else-if="'count' in item && item.count">
                    {{ item.count }}
                  </AutoListItemBodyRightBadge>
                  <AutoListItemBodyRightChevron v-if="platform.isMappedIos"/>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
