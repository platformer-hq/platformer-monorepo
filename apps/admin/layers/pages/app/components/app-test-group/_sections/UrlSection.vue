<script setup lang="ts">
import { Translation } from '#i18n';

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
      footer: 'Link that will be opened whenever test group users visit the application. It must either have {0} or {1} protocol',
      placeholder: 'required',
      title: 'URL',
    },
    ru: {
      footer: 'Ссылка, которая будет использована для показа пользователям из тестовой группы. Она должна иметь {0} или {1} протокол',
      placeholder: 'обязательно',
      title: 'Ссылка',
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
                type="url"
                autocorrect="off"
              />
            </ListItemBodyLeftInput>
          </template>
        </ListItemStatic>
      </ListItem>
    </VList>
    <template #footer>
      <SectionFooter>
        <Translation keypath="footer">
          <b>HTTP</b>
          <b>HTTPS</b>
        </Translation>
      </SectionFooter>
    </template>
  </VSection>
</template>
