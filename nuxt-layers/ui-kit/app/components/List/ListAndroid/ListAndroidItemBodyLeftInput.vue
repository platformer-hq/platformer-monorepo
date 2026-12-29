<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'label'
   */
  as?: KnownHtmlTag;
  /**
   * @default 'regular'
   */
  variant?: 'regular' | 'disabled';
}>(), {
  as: 'label',
  variant: 'regular',
});

const cn = useCssModule('cn');

const variantClasses: Record<'regular' | 'disabled', string | undefined> = {
  disabled: cn.rootDisabled,
  regular: cn.rootRegular,
};
</script>

<template>
  <component :is="as" :class="variantClasses[variant]">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .rootRegular {
    --input-text-color: var(--tgui-list-android-item-body-left-input-regular-text-color);
    --input-placeholder-color: var(--tgui-list-android-item-body-left-input-regular-placeholder-color);
  }

  .rootDisabled {
    --input-text-color: var(--tgui-list-android-item-body-left-input-disabled-text-color);
    --input-placeholder-color: var(--tgui-list-android-item-body-left-input-disabled-placeholder-color);
  }
}
</style>
