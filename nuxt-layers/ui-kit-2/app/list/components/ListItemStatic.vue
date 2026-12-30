<script setup lang="ts">
// A list item that doesn't react to presses. It may contain inputs and buttons.
import ListItemContent, {
  type ListItemContentProps,
  type ListItemContentSlots,
} from './_ListItemContent.vue';

export type ListItemStaticProps = ListItemContentProps;

const props = withDefaults(defineProps<ListItemStaticProps>(), {
  // Undefined rather than false, so ListItemContent applies its own default.
  separator: undefined,
});
const slots = defineSlots<ListItemContentSlots>();
// Typed names of the passed slots, to forward them to the content.
const slotNames = () => Object.keys(slots) as (keyof ListItemContentSlots)[];
</script>

<template>
  <div :class="[cn.root, !$slots.left && cn.rootNoLeft]">
    <ListItemContent v-bind="props">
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
