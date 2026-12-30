<script setup lang="ts">
defineProps<{
  readonly: boolean;
  refreshing: boolean;
  disabled: boolean;
  shimmerEnabled: boolean;
}>();

const value = defineModel<string>({ required: true });

const { t } = useI18n({
  messages: {
    en: {
      footer: 'Test group display name. It will only be visible to the application managers',
      placeholder: 'optional',
      title: 'Title',
    },
    ru: {
      footer: 'Отображаемое имя тестовой группы. Оно будет видно только менеджерам приложения',
      placeholder: 'опционально',
      title: 'Заголовок',
    },
  },
});
</script>

<template>
  <VSection list-bg-color="section-bg" class="mt-4">
    <template #header>
      <SectionHeader>
        {{ t('title') }}
      </SectionHeader>
    </template>
    <VList>
      <ListItem>
        <ListItemStatic>
          <template v-if="refreshing && !value && shimmerEnabled" #bodyLeftLabel>
            <ListItemBodyLeftLabel>
              <TextShimmerBox :width="100"/>
            </ListItemBodyLeftLabel>
          </template>
          <template v-else-if="readonly" #bodyLeftLabel>
            <ListItemBodyLeftLabel>
              {{ value }}
            </ListItemBodyLeftLabel>
          </template>
          <template v-else #bodyLeftInput>
            <ListItemBodyLeftInput>
              <ListItemBodyLeftInputElement
                v-model="value"
                :placeholder="t('placeholder')"
                :disabled
                autocorrect="off"
              />
            </ListItemBodyLeftInput>
          </template>
        </ListItemStatic>
      </ListItem>
    </VList>
    <template #footer>
      <SectionFooter>
        {{ t('footer') }}
      </SectionFooter>
    </template>
  </VSection>
</template>
