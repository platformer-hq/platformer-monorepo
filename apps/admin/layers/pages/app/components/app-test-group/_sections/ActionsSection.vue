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
  <AutoSection style="margin-top: 16px" list-bg-color="section-bg">
    <AutoList>
      <AutoListItem
        :variant="disabled ? 'placeholder' : 'destructive'"
        :clickable="!disabled"
        @click="!disabled && handleDelete()"
      >
        <template #bodyLeftLabel>
          <AutoListItemBodyLeftLabel>
            {{ t('deleteButton.text') }}
          </AutoListItemBodyLeftLabel>
        </template>
      </AutoListItem>
    </AutoList>
  </AutoSection>
</template>
