<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

withDefaults(defineProps<{
  /**
   * @default 'i'
   */
  as?: KnownHtmlTag;
  /**
   * The icon size.
   * - `small` - 28px
   * - `large` - 42px
   * @default 'small'
   */
  size?: 'small' | 'large';
  rounded?: boolean;
}>(), {
  as: 'i',
  size: 'small',
});

const cn = useCssModule('cn');

const sizeClasses: Record<'small' | 'large', string | undefined> = {
  large: cn.rootLarge,
  small: cn.rootSmall,
};
</script>

<template>
  <component :is="as" :class="[cn.root, rounded && cn.rootRounded, sizeClasses[size]]">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .rootSmall {
    width: 28px;
    height: 28px;
  }

  .rootLarge {
    width: 42px;
    height: 42px;
    margin-left: -6px;
  }

  .rootRounded {
    border-radius: 8px;
  }
}
</style>
