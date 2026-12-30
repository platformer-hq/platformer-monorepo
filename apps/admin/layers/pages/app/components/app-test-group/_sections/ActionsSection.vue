<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';

defineProps<{ disabled: boolean }>();
const emit = defineEmits<{ delete: [] }>();

const { t } = useI18n({
  messages: {
    en: {
      deleteButton: {
        text: 'Delete test group',
      },
      deletePopup: {
        cancel: 'Cancel',
        confirm: 'Delete test group',
        message: 'Are you sure you want to delete the test group?',
        title: 'Confirm deletion',
      },
    },
    ru: {
      deleteButton: {
        text: 'Удалить тестовую группу',
      },
      deletePopup: {
        cancel: 'Отмена',
        confirm: 'Удалить тестовую группу',
        message: 'Вы уверены, что хотите удалить эту тестовую группу?',
        title: 'Подтвердите удаление',
      },
    },
  },
});

const handleDelete = async () => {
  if (await popup.show({
    buttons: [
      { id: 'no', text: t('deletePopup.cancel'), type: 'default' },
      { id: 'yes', text: t('deletePopup.confirm'), type: 'destructive' },
    ],
    message: t('deletePopup.message'),
    title: t('deletePopup.title'),
  }) === 'yes') {
    emit('delete');
  }
};
</script>

<template>
  <VSection class="mt-4" list-bg-color="section-bg">
    <VList>
      <ListItem>
        <ListItemButton
          :color="disabled ? 'subtitle-text' : 'destructive-text'"
          :active="!disabled"
          :disabled
          @click="handleDelete"
        >
          <template #bodyLeftLabel>
            <ListItemBodyLeftLabel>
              {{ t('deleteButton.text') }}
            </ListItemBodyLeftLabel>
          </template>
        </ListItemButton>
      </ListItem>
    </VList>
  </VSection>
</template>
