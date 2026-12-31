<script setup lang="ts">
import {
  IconApps30,
  IconLockFill28,
  IconPersonHanshakeFill28,
  IconTrades30,
  IconUserCircleFill28,
} from '@workspace/icons';
import { Result } from '@workspace/result';

import type { AnyColor } from '~ui-kit/types';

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

const createIconComponent = <C extends Component>(component: C) => ({
  component,
  kind: 'component' as const,
});
const createCustomIconComponent = <C extends Component>(
  component: C,
  size: number,
  bgColor: AnyColor,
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
      title: t('apps'),
      to: createAppsPageNavParams(),
    }, {
      count: data.value?.invitesCount,
      hasCounter: true,
      icon: createCustomIconComponent(IconPersonHanshakeFill28, 20, '#FF9500'),
      title: t('invites'),
      to: createManagementInvitesPageNavParams(),
    }, {
      count: data.value?.transferRequestsCount,
      hasCounter: true,
      icon: createIconComponent(IconTrades30),
      title: t('transferRequests'),
      to: createTransferRequestsPageNavParams(),
    }],
    [{
      icon: createCustomIconComponent(IconUserCircleFill28, 24, '#FF3B30'),
      title: t('account'),
      to: createAccountPageNavParams(),
    }, {
      icon: createCustomIconComponent(IconLockFill28, 24, '#8E8E93'),
      title: t('privacy'),
      to: createPrivacyPageNavParams(),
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
        <VSection
          v-for="(section, sectionIdx) in sections"
          :key="sectionIdx"
          :style="sectionIdx > 0 ? {marginTop: '16px'} : undefined"
          list-bg-color="section-bg"
        >
          <VList>
            <ListItem v-for="item in section" :key="item.title">
              <ListItemLink :to="item.to">
                <template #left>
                  <ListItemLeft size="icon">
                    <ListItemLeftIcon pad-left>
                      <ListItemLeftIconElement
                        rounded
                        :style="item.icon.kind === 'custom' ? {
                          background: anyColorToCssColor(item.icon.bgColor),
                          color: 'white',
                        } : undefined"
                      >
                        <component
                          :is="item.icon.component"
                          :size="item.icon.kind === 'custom' ? item.icon.size : undefined"
                        />
                      </ListItemLeftIconElement>
                    </ListItemLeftIcon>
                  </ListItemLeft>
                </template>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel :max-lines="1">
                    {{ item.title }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyRight>
                  <ListItemBodyRight>
                    <ShimmerBox
                      v-if="'hasCounter' in item && item.count === undefined && isPending"
                      class="size-6 rounded-full"
                    />
                    <ListItemBodyRightBadge v-else-if="'count' in item && item.count">
                      {{ item.count }}
                    </ListItemBodyRightBadge>
                    <ListItemBodyRightChevron/>
                  </ListItemBodyRight>
                </template>
              </ListItemLink>
            </ListItem>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
