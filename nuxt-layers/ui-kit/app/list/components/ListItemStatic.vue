<script setup lang="ts">
// A list item that doesn't react to presses. It may contain inputs and buttons.
import { reactiveOmit } from '@vueuse/core';

import type { AnyColor } from '~ui-kit/types';
import { anyColorToCssColor } from '~ui-kit/utils/anyColorToCssColor';

import ListItemContent, {
  type ListItemContentProps,
  type ListItemContentSlots,
} from './_ListItemContent.vue';

export interface ListItemStaticProps extends ListItemContentProps {
  /**
   * Color of the label. The other parts have colors of their own.
   * @default The inherited one
   */
  color?: AnyColor;
}

const props = withDefaults(defineProps<ListItemStaticProps>(), {
  // Undefined rather than false, so ListItemContent applies its own default.
  separator: undefined,
});
const slots = defineSlots<ListItemContentSlots>();
// Typed names of the passed slots, to forward them to the content.
const slotNames = () => Object.keys(slots) as (keyof ListItemContentSlots)[];

const contentProps = reactiveOmit(props, 'color');
</script>

<template>
  <div
    :class="[cn.root, !$slots.left && cn.rootNoLeft]"
    :style="{ color: color && anyColorToCssColor(color) }"
  >
    <ListItemContent v-bind="contentProps">
      <template v-for="name in slotNames()" #[name]>
        <slot :name/>
      </template>
    </ListItemContent>
  </div>
</template>

<style lang="scss" module="cn">
@use "./list-item";

@layer components {
  .root {
    @include list-item.root;
  }

  .rootNoLeft {
    @include list-item.no-left;
  }
}
</style>
