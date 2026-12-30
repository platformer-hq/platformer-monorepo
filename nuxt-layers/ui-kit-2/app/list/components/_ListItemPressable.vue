<script setup lang="ts">
// The base of ListItemButton and ListItemLink: a list item reacting to presses. It must not
// contain other interactive elements; use ListItemStatic for them.
import { reactiveOmit } from '@vueuse/core';

import ButtonBase, {
  type ButtonBasePalette,
  type ButtonBaseProps,
} from '~ui-kit-2/buttons/components/ButtonBase.vue';

import ListItemContent, {
  type ListItemContentProps,
  type ListItemContentSlots,
} from './_ListItemContent.vue';

export interface ListItemPressableProps
  extends ListItemContentProps, Pick<ButtonBaseProps, 'active'> {
  /**
   * The interactive element: `button` for ListItemButton, NuxtLink for ListItemLink.
   */
  as: NonNullable<ButtonBaseProps['as']>;
}

const props = withDefaults(defineProps<ListItemPressableProps>(), {
  // Undefined rather than false, so ButtonBase and ListItemContent apply their own defaults.
  active: undefined,
  separator: undefined,
});
const slots = defineSlots<ListItemContentSlots>();
// Typed names of the passed slots, to forward them to the content.
const slotNames = () => Object.keys(slots) as (keyof ListItemContentSlots)[];

// No palette colors: the item keeps a transparent background and the inherited text color.
const palette: ButtonBasePalette = {};

const contentProps = reactiveOmit(props, 'as', 'active');
</script>

<template>
  <ButtonBase
    :as
    :active
    :palette
    pressed-scale="none"
    :class="[cn.root, !$slots.left && cn.rootNoLeft]"
  >
    <ListItemContent v-bind="contentProps">
      <template v-for="name in slotNames()" #[name]>
        <slot :name/>
      </template>
    </ListItemContent>
  </ButtonBase>
</template>

<style lang="scss" module="cn">
@use "./list-item";

@layer components {
  // Overrides the rules of ButtonBase, which are in a sublayer.
  .root {
    @include list-item.root;

    width: 100%;
    border: none;
    font: inherit;
    text-align: start;
    text-decoration: none;

    // ButtonBase removes the outline. It's drawn inside, since a list clips its items.
    &:focus-visible {
      @include a11y.focusRing;
    }
  }

  .rootNoLeft {
    @include list-item.no-left;
  }
}
</style>
