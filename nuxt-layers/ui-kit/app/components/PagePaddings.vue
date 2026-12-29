<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

export interface PagePaddingsProps {
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * @default true
   */
  top?: boolean;
  /**
   * @default true
   */
  left?: boolean;
  /**
   * @default true
   */
  right?: boolean;
  /**
   * @default true
   */
  bottom?: boolean;
}

const {
  as = 'div',
  bottom = true,
  left = true,
  right = true,
  top = true,
} = defineProps<PagePaddingsProps>();

</script>

<template>
  <component
    :is=
    as
    :class="[
      top && cn.rootTop,
      left && cn.rootLeft,
      bottom && cn.rootBottom,
      right && cn.rootRight,
    ]"
  >
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .rootTop {
    padding-top: var(--tgui-page-paddings-top, 16px);
  }

  .rootLeft {
    padding-left: var(--tgui-page-paddings-left, 16px);
  }

  .rootRight {
    padding-right: var(--tgui-page-paddings-right, 16px);
  }

  .rootBottom {
    padding-bottom: var(--tgui-page-paddings-bottom, 16px);
  }
}
</style>
