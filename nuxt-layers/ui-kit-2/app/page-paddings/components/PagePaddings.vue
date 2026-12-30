<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit-2/types';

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
    :is="as"
    :class="[
      cn.root,
      top && cn.rootTop,
      left && cn.rootLeft,
      right && cn.rootRight,
      bottom && cn.rootBottom,
    ]"
  >
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    // The padding of each enabled side.
    --page-paddings-size: 16px;
  }

  .rootTop {
    padding-top: var(--page-paddings-size);
  }

  .rootLeft {
    padding-left: var(--page-paddings-size);
  }

  .rootRight {
    padding-right: var(--page-paddings-size);
  }

  .rootBottom {
    padding-bottom: var(--page-paddings-size);
  }
}
</style>
