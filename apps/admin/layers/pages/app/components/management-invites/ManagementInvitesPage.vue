<script setup lang="ts">
const { t } = useI18n({
  messages: {
    en: {
      empty: 'You have no management invites',
      invite: {
        subtitle: 'From {name} → {role}',
      },
      role: {
        admin: 'Admin',
        member: 'Member',
      },
      title: 'App management invites',
    },
    ru: {
      empty: 'У Вас нет приглашений на управление',
      invite: {
        subtitle: 'От {name} → {role}',
      },
      role: {
        admin: 'Админ',
        member: 'Участник',
      },
      title: 'Приглашения на управление приложением',
    },
  },
});

const { data } = useQuery(useManagementInvitesPageQueryMeta().options);
const initialData = data.value;
const hasInitialData = !!initialData;

const invites = computed(() => {
  if (!data.value) {
    return [210, 180, 160].map((width, idx) => ({ key: idx, kind: 'width' as const, width }));
  }
  if (!data.value.length) {
    return [{ key: initialData?.[0]?.id || 0, kind: 'empty' as const }];
  }
  return data.value.map((invite, idx) => ({
    invite,
    key: hasInitialData ? invite.id : idx,
    kind: 'invite' as const,
  }));
});

const createInviteNavOptions = (invite: NonNullable<typeof data.value>[number]) => ({
  app: { id: invite.app.id, title: invite.app.title },
  inviteId: invite.id,
  role: invite.role,
  sender: { id: invite.from.id, name: invite.from.name },
});

watch(invites, invites => {
  if (invites[0]?.kind === 'invite') {
    preloadManagementInvitePage(createInviteNavOptions(invites[0].invite));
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
                v-for="item in invites"
                :key="item.key"
                :large="item.kind !== 'empty'"
                :clickable="item.kind === 'invite'"
                @click="item.kind === 'invite' && navigateToManagementInvitePage(
                  createInviteNavOptions(item.invite),
                )"
              >
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    <template v-if="item.kind === 'invite'">
                      {{ item.invite.app.title }}
                      <ColorBox as="span" text="subtitle-text">
                        #{{ item.invite.app.id }}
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
                    <template v-if="item.kind === 'invite'">
                      {{ t('invite.subtitle', {
                        name: `${item.invite.from.name} #${item.invite.from.id}`,
                        role: {
                          [LocalAppManagementInviteRole.Admin]: t('role.admin'),
                          [LocalAppManagementInviteRole.Member]: t('role.member'),
                        }[item.invite.role]
                      }) }}
                    </template>
                    <TextShimmerBox v-else-if="item.kind === 'width'" :width="item.width / 2"/>
                  </AutoListItemBodyLeftSubtitle>
                </template>
                <template v-if="item.kind === 'invite'" #bodyRight>
                  <AutoListItemBodyRight>
                    <AutoListItemBodyRightChevron/>
                  </AutoListItemBodyRight>
                </template>
              </AutoListItem>
            </TransitionGroup>
          </UseListItemTransition>
        </AutoSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
