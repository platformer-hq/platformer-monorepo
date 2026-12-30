<script setup lang="ts">
import type { BaseTransitionProps } from 'vue';

/**
 * Fades a block in while scaling it up a little, and back.
 */
defineProps<{
  /**
   * True to play the transition on the initial render too.
   */
  appear?: boolean;
  /**
   * Set to `out-in` to swap one block for another.
   */
  mode?: BaseTransitionProps['mode'];
}>();
defineSlots<{
  /**
   * A single element with `v-if`, or several ones with `v-else`.
   */
  default(): unknown;
}>();
</script>

<template>
  <Transition
    :appear
    :mode
    :enter-active-class="cn.active"
    :leave-active-class="cn.active"
    :enter-from-class="cn.hidden"
    :leave-to-class="cn.hidden"
  >
    <slot/>
  </Transition>
</template>

<style lang="scss" module="cn">
@layer components {
  .active {
    transition: 200ms ease-out;
    transition-property: opacity, scale;

    // Without a transition Vue swaps the blocks at once.
    @include motion.reduced {
      transition: none;
    }
  }

  .hidden {
    opacity: 0;
    scale: 0.98;
  }
}
</style>
