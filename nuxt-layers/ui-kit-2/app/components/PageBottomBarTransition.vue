<script setup lang="ts">
import { playTransition, type TransitionPhase } from '~ui-kit-2/_transitions';

/**
 * Rolls PageBottomBar out from the bottom edge of the screen and back. Show the bar once the page
 * has entered (see `useIsCurrentPageEntered`), so the two animations don't mix.
 */
const props = withDefaults(defineProps<{
  /**
   * @default 500ms, ease-in-out
   */
  animationOptions?: KeyframeAnimationOptions;
  /**
   * How long to wait before the bar appears, in milliseconds. The bar leaves without a delay.
   * @default 0
   */
  enterDelay?: number;
}>(), {
  animationOptions: () => ({ duration: 500, easing: 'ease-in-out' }),
  enterDelay: 0,
});
defineSlots<{
  /**
   * PageBottomBar with `v-if`.
   */
  default(): unknown;
}>();

const animate = (phase: TransitionPhase, el: Element, done: VoidFunction) => {
  const { height, paddingBottom, paddingTop } = getComputedStyle(el);
  playTransition({
    done,
    el,
    keyframes: {
      height: ['0px', height],
      marginBottom: ['-24px', '0px'],
      opacity: [0, 0, 0, 1],
      overflow: ['hidden', 'hidden'],
      paddingBottom: ['0px', paddingBottom],
      paddingTop: ['0px', paddingTop],
    },
    options: phase === 'enter' && props.enterDelay
      // `backwards` keeps the bar collapsed while the delay lasts.
      ? { ...props.animationOptions, delay: props.enterDelay, fill: 'backwards' }
      : props.animationOptions,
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
