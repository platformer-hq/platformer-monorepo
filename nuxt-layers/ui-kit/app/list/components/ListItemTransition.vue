<script setup lang="ts">
import { animateListItem } from './_animateListItem';

/**
 * Expands a single ListItem when it's added to a list and collapses it when it's removed. For
 * items rendered with `v-for` use ListItemTransitionGroup.
 */
defineSlots<{
  /**
   * ListItem with `v-if`.
   */
  default(): unknown;
}>();
</script>

<template>
  <Transition
    :css="false"
    @enter="(el, done) => animateListItem('enter', el, done)"
    @leave="(el, done) => animateListItem('leave', el, done)"
  >
    <slot/>
  </Transition>
</template>
