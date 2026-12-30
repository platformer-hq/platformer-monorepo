<script setup lang="ts">
defineProps<{ disabled: boolean }>();

const enabled = defineModel<boolean>({ required: true });

const { t } = useI18n({
  messages: {
    en: { title: 'Enabled' },
    ru: { title: 'Включена' },
  },
});
</script>

<template>
  <VSection list-bg-color="section-bg">
    <VList>
      <SwitchListItem v-model:checked="enabled" :title="t('title')" :disabled/>
    </VList>
  </VSection>
</template>
