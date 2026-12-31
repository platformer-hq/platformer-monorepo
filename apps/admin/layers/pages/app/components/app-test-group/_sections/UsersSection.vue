<script setup lang="ts">
defineProps<{
  disabled: boolean;
  max?: number;
  readonly: boolean;
  /**
   * Key of the user selection the section starts.
   */
  selectionKey: string;
}>();

const users = defineModel<{ id: number; name: string }[]>({ required: true });

const { t } = useI18n({
  messages: {
    en: {
      add: 'Add users',
      empty: 'No users selected',
      footer: 'A list of users to which this test group URL will be applied',
      remove: 'Remove user',
      title: 'Users',
    },
    ru: {
      add: 'Добавить пользователей',
      empty: 'Пользователи не выбраны',
      footer: 'Список пользователей, к которым будет применён URL тестовой группы',
      remove: 'Удалить пользователя',
      title: 'Пользователи',
    },
  },
});
const navigateToUserSelection = useNavigateToUserSelectionPage();
</script>

<template>
  <VSection list-bg-color="section-bg" class="mt-4">
    <template #header>
      <SectionHeader>
        {{ t('title') }}
      </SectionHeader>
    </template>
    <VList>
      <ListItemTransitionGroup>
        <ListItem v-if="!users.length && readonly" key="empty">
          <ListItemStatic>
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                {{ t('empty') }}
              </ListItemBodyLeftLabel>
            </template>
          </ListItemStatic>
        </ListItem>
        <ListItem v-if="!readonly" key="add">
          <ListItemButton
            :color="disabled ? 'subtitle-text' : 'link'"
            :active="!disabled"
            :disabled
            @click="navigateToUserSelection({
              limit: max,
              multiple: true,
              onConfirm: { key: selectionKey, kind: 'return' },
              selectedUsers: users,
            })"
          >
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                {{ t('add') }}
              </ListItemBodyLeftLabel>
            </template>
          </ListItemButton>
        </ListItem>
        <ListItem v-for="user in users" :key="user.id">
          <ListItemStatic :color="disabled ? 'subtitle-text' : undefined">
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                {{ user.name }}
                <span class="text-subtitle-text">
                  #{{ user.id }}
                </span>
              </ListItemBodyLeftLabel>
            </template>
            <template v-if="!disabled && !readonly" #bodyRight>
              <ListItemBodyRight>
                <ListItemBodyRightClear
                  :label="t('remove')"
                  @click="users = users.filter(u => u.id !== user.id)"
                />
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
</template>
