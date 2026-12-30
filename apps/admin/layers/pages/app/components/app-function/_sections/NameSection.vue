<script setup lang="ts">
defineProps<{
  readonly: boolean;
  refreshing: boolean;
  disabled: boolean;
  shimmerEnabled: boolean;
  maxLength?: number;
}>();

const value = defineModel<string>({ required: true });

const { t } = useI18n({
  messages: {
    en: {
      footer: {
        limited: [
          'Function name used to call the function. Maximum length: {count} character. Allowed characters: Latin letters (A–Z, a–z) and digits (0–9). The first character must be a letter.',
          'Function name used to call the function. Maximum length: {count} characters. Allowed characters: Latin letters (A–Z, a–z) and digits (0–9). The first character must be a letter.',
        ].join(' | '),
        unlimited: 'Function name used to call the function. Allowed characters: Latin letters (A–Z, a–z) and digits (0–9). The first character must be a letter.',
      },
      placeholder: 'required',
    },
    ru: {
      footer: {
        limited: [
          'Имя функции, используемое для её вызова. Максимальная длина — {count} символов. Допустимые символы: латинские буквы (A–Z, a–z) и цифры (0–9). Первый символ должен быть буквой.',
          'Имя функции, используемое для её вызова. Максимальная длина — {count} символ. Допустимые символы: латинские буквы (A–Z, a–z) и цифры (0–9). Первый символ должен быть буквой.',
          'Имя функции, используемое для её вызова. Максимальная длина — {count} символа. Допустимые символы: латинские буквы (A–Z, a–z) и цифры (0–9). Первый символ должен быть буквой.',
          'Имя функции, используемое для её вызова. Максимальная длина — {count} символов. Допустимые символы: латинские буквы (A–Z, a–z) и цифры (0–9). Первый символ должен быть буквой.',
        ].join(' | '),
      },
      placeholder: 'обязательно',
    },
  },
});

</script>

<template>
  <VSection list-bg-color="section-bg" class="mt-4">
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
      <SectionFooter class="whitespace-pre-line">
        {{ maxLength ? t('footer.limited', {count: maxLength}) : t('footer.unlimited') }}
      </SectionFooter>
    </template>
  </VSection>
</template>
