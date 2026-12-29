<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

import { injectListItemOptions } from './_provider.js';

withDefaults(defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * True if the elements direction must be reversed.
   */
  reversed?: boolean;
}>(), {
  as: 'div',
});
defineSlots<{
  input(): unknown;
  label(): unknown;
  subtitle(): unknown;
}>();

const { large } = injectListItemOptions();
</script>

<template>
  <component :is="as" :class="cn.root">
    <slot v-if="'input' in $slots" name="input"/>
    <div
      v-else
      :class="[
        cn.texts,
        large ? cn.textsLarge : cn.textsSmall,
        reversed && cn.textsReversed,
        reversed && !large && cn.textsSmallReversed,
        !('subtitle' in $slots) && cn.textsLabelOnly,
      ]"
    >
      <slot name="label" />
      <slot name="subtitle"/>
    </div>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    height: 100%;
    min-width: 0;
  }

  .texts {
    height: 100%;
    display: flex;
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
  }

  .textsReversed {
    flex-flow: column-reverse;
  }

  .textsSmall {
    padding: 4px 0 6px;
  }

  .textsSmallReversed {
    padding: 6px 0 4px;
  }

  .textsLarge {
    padding: 10px 0 9px;
    gap: 1px;
  }

  .textsLabelOnly {
    padding: 15px 0;
  }
}
</style>
