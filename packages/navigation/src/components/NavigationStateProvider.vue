<script lang="ts" setup>
import { computed, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { provideRoutingState, type RoutingDirection } from '../routing-state.js';

const router = useRouter();

let prevPosition = router.options.history.state.position as number;
const direction = ref<RoutingDirection>('initial');
const isBackwardNavigationPending = ref(false);

// Whenever the the current route changes, we update the position.
onUnmounted(
  router.afterEach(() => {
    const nextPosition = router.options.history.state.position as number;
    // A navigation run with `useAsBackwardNavigation` moves back without going back in history.
    // The flag applies to a single navigation only.
    const isBackward = isBackwardNavigationPending.value;
    isBackwardNavigationPending.value = false;
    direction.value = isBackward || nextPosition < prevPosition ? 'backward' : 'forward';
    prevPosition = nextPosition;
  }),
);

provideRoutingState({
  direction: computed(() => direction.value),
  isBackwardNavigationPending,
});
</script>

<template>
  <slot/>
</template>
