<script setup lang="ts">
import { injectListItemOptions } from './_provider';

defineProps<{
  /**
   * True if the label goes below the subtitle.
   */
  reversed?: boolean;
}>();
defineSlots<{
  input(): unknown;
  label(): unknown;
  subtitle(): unknown;
}>();

const { large } = injectListItemOptions();
</script>

<template>
  <div :class="cn.root">
    <slot v-if="'input' in $slots" name="input"/>
    <div v-else :class="[cn.texts, reversed && cn.textsReversed, large && cn.textsLarge]">
      <slot name="label"/>
      <slot name="subtitle"/>
    </div>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    min-width: 0;
    height: 100%;
  }

  .texts {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    height: 100%;

    @include platform.apple {
      padding-block: 6px;
    }

    @include platform.common {
      gap: 2px;
      padding: 10px 0;
    }
  }

  .textsReversed {
    flex-direction: column-reverse;
  }

  // Comes after `textsReversed`: a large item has the same paddings either way.
  .textsLarge {
    @include platform.apple {
      gap: 1px;
      padding: 10px 0 9px;
    }
  }
}
</style>
