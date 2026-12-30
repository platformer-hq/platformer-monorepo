<script setup lang="ts">
// A list item navigating to a page or a URL. Being a link, it prefetches the page.
import { reactiveOmit } from '@vueuse/core';
import type { RouteLocationRaw } from 'vue-router';

import { NuxtLink } from '#components';

import type { ListItemContentSlots } from './_ListItemContent.vue';
import ListItemPressable, { type ListItemPressableProps } from './_ListItemPressable.vue';

export interface ListItemLinkProps extends Omit<ListItemPressableProps, 'as'> {
  /**
   * A route location or a URL, such as `create<Name>PageNavParams()`.
   */
  to: RouteLocationRaw;
  /**
   * True to replace the current history entry instead of pushing a new one.
   */
  replace?: boolean;
}

const props = withDefaults(defineProps<ListItemLinkProps>(), {
  // Undefined rather than false, so ListItemPressable applies its own defaults.
  active: undefined,
  separator: undefined,
});
const slots = defineSlots<ListItemContentSlots>();
// Typed names of the passed slots, to forward them to the pressable.
const slotNames = () => Object.keys(slots) as (keyof ListItemContentSlots)[];

const pressableProps = reactiveOmit(props, 'to', 'replace');
</script>

<template>
  <ListItemPressable v-bind="pressableProps" :as="NuxtLink" :to :replace>
    <template v-for="name in slotNames()" #[name]>
      <slot :name/>
    </template>
  </ListItemPressable>
</template>
