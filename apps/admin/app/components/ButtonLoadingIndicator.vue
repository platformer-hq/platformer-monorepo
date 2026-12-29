<script setup lang="ts">
defineProps<{ show?: boolean }>();

const transition = createReversibleTransition({
  animatedProperties({ el, transition }) {
    return reverseTransitionKeyframesIfLeave({
      marginLeft: ['0px', '8px', '8px'],
      opacity: [0, 0, 1],
      transform: ['scale(0.93)', 'scale(1)'],
      width: ['0px', el.clientWidth + 'px'],
    }, transition);
  },
  animationOptions: {
    duration: 300,
    easing: 'ease-out',
    fill: 'both',
  },
});
</script>

<template>
  <Transition v-bind="transition" :css="false">
    <AutoLoadingIndicator v-if="show" :size="20"/>
  </Transition>
</template>
