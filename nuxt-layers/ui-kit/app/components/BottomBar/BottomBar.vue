<script setup lang="ts">
import { useElementSize } from '@vueuse/core';

const rootRef = useTemplateRef('root');
const rootEl = computed(() => rootRef.value?.element);

// Lifts toasts above the bar.
const toastsStore = useToastsStore();
const toastsStoreKey = Symbol('bottom-bar');
const { height } = useElementSize(rootEl, undefined, { box: 'border-box' });
watch(height, value => toastsStore.setBottomBarHeight(toastsStoreKey, value), { immediate: true });
onBeforeUnmount(() => toastsStore.setBottomBarHeight(toastsStoreKey, undefined));

defineExpose({ element: rootEl });
</script>

<template>
  <SafeAreaInsets ref="root" :class="cn.root" left right bottom>
    <slot/>
  </SafeAreaInsets>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: sticky;
    bottom: 0;
    left: 0;
    right: 0;
    transition: 300ms ease-out;

    @include motion.reduced {
      transition: none;
    }
  }
}
</style>
