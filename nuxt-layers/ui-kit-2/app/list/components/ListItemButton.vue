<script setup lang="ts">
// A list item performing an action in place. Use ListItemLink to navigate.
import type { ListItemContentSlots } from './_ListItemContent.vue';
import ListItemPressable, { type ListItemPressableProps } from './_ListItemPressable.vue';

export type ListItemButtonProps = Omit<ListItemPressableProps, 'as'>;

const props = withDefaults(defineProps<ListItemButtonProps>(), {
  // Undefined rather than false, so ListItemPressable applies its own defaults.
  active: undefined,
  separator: undefined,
});
const slots = defineSlots<ListItemContentSlots>();
// Typed names of the passed slots, to forward them to the pressable.
const slotNames = () => Object.keys(slots) as (keyof ListItemContentSlots)[];
</script>

<template>
  <ListItemPressable v-bind="props" as="button" type="button">
    <template v-for="name in slotNames()" #[name]>
      <slot :name/>
    </template>
  </ListItemPressable>
</template>
