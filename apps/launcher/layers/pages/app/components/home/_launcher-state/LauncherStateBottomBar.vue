<script setup lang="ts">
const props = defineProps<{
  action?: 'retry' | 'redirect' | 'redirecting';
}>();
defineEmits<{
  retry: [];
  redirect: [];
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        label: {
          redirect: 'Redirect',
          redirecting: 'Redirecting',
          retry: 'Try again',
        },
      },
    },
    ru: {
      button: {
        label: {
          redirect: 'Перенаправить',
          redirecting: 'Перенаправляем',
          retry: 'Попробовать снова',
        },
      },
    },
  },
});

const isButtonEnabled = computed(() => props.action !== 'redirecting');
</script>

<template>
  <PageBottomBarTransition>
    <PageBottomBar v-if="action">
      <VButton
        :palette="isButtonEnabled ? 'filled' : { bg: 'var(--overlay-bg-color)', text: 'text' }"
        full-width
        :active="isButtonEnabled"
        :disabled="!isButtonEnabled"
        @click="action === 'redirect' ? $emit('redirect') : $emit('retry')"
      >
        <template #icon>
          <ButtonIconTransition collapse>
            <LoadingIndicator v-if="action === 'redirecting'" :size="20"/>
          </ButtonIconTransition>
        </template>
        <VTypo as="span" variant="body" weight="semibold">
          {{ t({
            retry: 'button.label.retry',
            redirect: 'button.label.redirect',
            redirecting: 'button.label.redirecting',
          }[action]) }}
        </VTypo>
      </VButton>
    </PageBottomBar>
  </PageBottomBarTransition>
</template>
