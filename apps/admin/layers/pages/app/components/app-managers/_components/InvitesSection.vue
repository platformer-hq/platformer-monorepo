<script setup lang="ts">
defineProps<{
  revokingInviteId?: number;
  readonly?: boolean;
  invites?: {
    id: number;
    from: string;
    role: string;
    to: {
      id: number;
      name: string;
    };
  }[];
}>();
defineEmits<{
  remove: [{ inviteId: number }];
}>();

const { t } = useI18n({
  messages: {
    en: {
      footer: 'List of pending management invites that should be accepted by the invitees',
      invite: {
        revoke: 'Revoke the invite',
        subtitle: 'From {name} → {role}',
      },
      title: 'Management invites',
    },
    ru: {
      footer: 'Список активных приглашений на управление',
      invite: {
        revoke: 'Отозвать приглашение',
        subtitle: 'От {name} → {role}',
      },
      title: 'Приглашения на управление',
    },
  },
});
</script>

<template>
  <ScaleTransition>
    <VSection v-if="invites?.length" list-bg-color="section-bg" class="mt-4">
      <template #header>
        <SectionHeader>
          {{ t('title') }}
        </SectionHeader>
      </template>
      <VList>
        <ListItemTransitionGroup>
          <ListItem v-for="invite in invites" :key="invite.id">
            <ListItemStatic large>
              <template #bodyLeftLabel>
                <ListItemBodyLeftLabel>
                  {{ invite.to.name }}
                  <ColorBox as="span" text="subtitle-text">
                    #{{ invite.to.id }}
                  </ColorBox>
                </ListItemBodyLeftLabel>
              </template>
              <template #bodyLeftSubtitle>
                <ListItemBodyLeftSubtitle :max-lines="2">
                  {{ t('invite.subtitle', { name: invite.from, role: invite.role }) }}
                </ListItemBodyLeftSubtitle>
              </template>
              <template v-if="!readonly" #bodyRight>
                <ListItemBodyRight>
                  <ButtonIconTransition>
                    <LoadingIndicator
                      v-if="revokingInviteId === invite.id"
                      color="hint"
                      :size="18"
                    />
                    <ListItemBodyRightClear
                      v-else-if="revokingInviteId === undefined"
                      :label="t('invite.revoke')"
                      @click="$emit('remove', {inviteId: invite.id})"
                    />
                  </ButtonIconTransition>
                </ListItemBodyRight>
              </template>
            </ListItemStatic>
          </ListItem>
        </ListItemTransitionGroup>
      </VList>
      <template #footer>
        <SectionFooter>
          {{ t('footer') }}
        </SectionFooter>
      </template>
    </VSection>
  </ScaleTransition>
</template>
