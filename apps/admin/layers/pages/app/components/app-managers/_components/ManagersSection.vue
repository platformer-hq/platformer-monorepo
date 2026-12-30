<script setup lang="ts">
interface Manager {
  id: number;
  name: string;
  role: string;
  isOwner: boolean;
}

const props = defineProps<{
  enabled?: boolean;
  readonly?: boolean;
  managers?: Manager[];
}>();
defineEmits<{
  invite: [];
  managerClick: [{ managerId: number }];
}>();

const { t } = useI18n({
  messages: {
    en: {
      footer: 'Each manager has a role that defines their permissions for application management. To assign someone as a manager, you need to send them an invitation.',
      invite: 'Invite to manage',
      learnMore: 'Learn more',
      title: 'Application managers',
    },
    ru: {
      footer: 'У каждого менеджера есть роль, которая определяет уровень доступа в приложении. Чтобы назначить кого-либо менеджером, необходимо отправить приглашение на управление.',
      invite: 'Пригласить на управление',
      learnMore: 'Подробнее',
      title: 'Менеджеры приложения',
    },
  },
});
const canInvite = computed(() => props.enabled && !props.readonly);
const initiallyHadData = !!props.managers;

const isItemClickable = (item: Manager | number) => {
  return props.enabled
    && !props.readonly
    && typeof item === 'object'
    && !item.isOwner;
};
</script>

<template>
  <VSection list-bg-color="section-bg">
    <template #header>
      <SectionHeader>
        {{ t('title') }}
      </SectionHeader>
    </template>
    <VList>
      <ListItem>
        <ListItemButton
          :color="canInvite ? 'link' : 'subtitle-text'"
          :active="canInvite"
          :disabled="!canInvite"
          @click="$emit('invite')"
        >
          <template #bodyLeftLabel>
            <ListItemBodyLeftLabel>
              {{ t('invite') }}
            </ListItemBodyLeftLabel>
          </template>
        </ListItemButton>
      </ListItem>
      <ListItemTransitionGroup>
        <ListItem
          v-for="(managerOrWidth, idx) in managers || [180, 230]"
          :key="initiallyHadData && typeof managerOrWidth === 'object'
            ? managerOrWidth.id
            : idx"
        >
          <ListItemButton
            :active="isItemClickable(managerOrWidth)"
            :disabled="!isItemClickable(managerOrWidth)"
            large
            @click="typeof managerOrWidth === 'object'
              && $emit('managerClick', { managerId: managerOrWidth.id })"
          >
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                <template v-if="typeof managerOrWidth === 'object'">
                  {{ managerOrWidth.name }}
                  <ColorBox as="span" text="subtitle-text">
                    #{{ managerOrWidth.id }}
                  </ColorBox>
                </template>
                <TextShimmerBox v-else :width="managerOrWidth"/>
              </ListItemBodyLeftLabel>
            </template>
            <template #bodyLeftSubtitle>
              <ListItemBodyLeftSubtitle>
                <template v-if="typeof managerOrWidth === 'object'">
                  {{ managerOrWidth.role }}
                </template>
                <TextShimmerBox v-else :width="managerOrWidth / 3"/>
              </ListItemBodyLeftSubtitle>
            </template>
            <template v-if="isItemClickable(managerOrWidth)" #bodyRight>
              <ListItemBodyRight>
                <ListItemBodyRightChevron/>
              </ListItemBodyRight>
            </template>
          </ListItemButton>
        </ListItem>
      </ListItemTransitionGroup>
    </VList>
    <template #footer>
      <SectionFooter>
        {{ t('footer') }}
        <ExternalLink href="https://docs.mini-apps.store/management-system">
          {{ t('learnMore') }}
        </ExternalLink>
      </SectionFooter>
    </template>
  </VSection>
</template>
