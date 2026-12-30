<script setup lang="ts">
import { playTransition, type TransitionPhase } from '~ui-kit/_transitions';

/**
 * Rolls a block out to its full height and back, along with its vertical margins and paddings.
 */
defineSlots<{
  /**
   * A single element with `v-if`.
   */
  default(): unknown;
}>();

const animate = (phase: TransitionPhase, el: Element, done: VoidFunction) => {
  const { height, marginBottom, marginTop, paddingBottom, paddingTop } = getComputedStyle(el);
  playTransition({
    done,
    el,
    keyframes: {
      height: ['0px', height],
      marginBottom: ['0px', marginBottom],
      marginTop: ['0px', marginTop],
      opacity: [0, 1],
      overflow: ['hidden', 'hidden'],
      paddingBottom: ['0px', paddingBottom],
      paddingTop: ['0px', paddingTop],
    },
    options: { duration: 300, easing: 'ease-out' },
    phase,
  });
};
</script>

<template>
  <Transition
    :css="false"
    @enter="(el, done) => animate('enter', el, done)"
    @leave="(el, done) => animate('leave', el, done)"
  >
    <slot/>
  </Transition>
</template>
