<script setup lang="ts">
import { animateListItem } from './_animateListItem';

/**
 * Expands the items added to a list and collapses the removed ones. For a single item use
 * ListItemTransition.
 */
defineProps<{
  /**
   * True to animate the items the group is rendered with too.
   */
  appear?: boolean;
}>();
defineSlots<{
  /**
   * ListItem elements, each with a key.
   */
  default(): unknown;
}>();
</script>

<template>
  <TransitionGroup
    :css="false"
    :appear
    @enter="(el, done) => animateListItem('enter', el, done)"
    @leave="(el, done) => animateListItem('leave', el, done)"
  >
    <slot/>
  </TransitionGroup>
</template>
