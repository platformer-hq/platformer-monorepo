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

preloadHomePage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItemTransitionGroup>
              <ListItem v-for="item in invites" :key="item.key">
                <ListItemButton
                  :large="item.kind !== 'empty'"
                  :active="item.kind === 'invite'"
                  :disabled="item.kind !== 'invite'"
                  @click="item.kind === 'invite' && navigateToManagementInvitePage(
                  createInviteNavOptions(item.invite),
                )"
                >
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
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
                    </ListItemBodyLeftLabel>
                  </template>
                  <template v-if="item.kind !== 'empty'" #bodyLeftSubtitle>
                    <ListItemBodyLeftSubtitle :max-lines="1">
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
                    </ListItemBodyLeftSubtitle>
                  </template>
                  <template v-if="item.kind === 'invite'" #bodyRight>
                    <ListItemBodyRight>
                      <ListItemBodyRightChevron/>
                    </ListItemBodyRight>
                  </template>
                </ListItemButton>
              </ListItem>
            </ListItemTransitionGroup>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
