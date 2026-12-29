<script setup lang="ts">
import { IconExclamationMarkTriangleFill28 } from '@workspace/icons';

const { t } = useI18n({
  messages: {
    en: {
      text: 'HTTP links work with a limited number of clients. Use them only during development',
      title: 'HTTP URL specified',
    },
    ru: {
      text: 'HTTP-ссылки работают в ограниченном количестве клиентов Telegram. Используйте их только в целях разработки',
      title: 'Указана HTTP-ссылка',
    },
  },
});
</script>

<template>
  <AutoRoundedPanel :class="cn.root">
    <AutoTypography class="mb-1.5" variant="body" weight="semibold">
      <IconExclamationMarkTriangleFill28 class="inline" :class="cn.icon" :size="20"/>
      {{ t('title') }}
    </AutoTypography>
    <AutoTypography>
      {{ t('text') }}
    </AutoTypography>
  </AutoRoundedPanel>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    background-color: var(--warning-bg-color);
    padding: 15px 16px;
  }

  .icon {
    vertical-align: middle;
    color: var(--warning-color);
  }
}
</style>
