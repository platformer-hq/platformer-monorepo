<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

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

</script>

<template>
  <component :is="as" :class="cn.root">
    <slot v-if="'input' in $slots" name="input"/>
    <div
      v-else
      :class="[
        cn.texts,
        reversed && cn.textsReversed,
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
    min-width: 0;
  }

  .texts {
    display: flex;
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    padding: 10px 0;
  }

  .textsLabelOnly {
    padding: 15px 0;
  }

  .textsReversed {
    flex-flow: column-reverse;
  }
}
</style>
