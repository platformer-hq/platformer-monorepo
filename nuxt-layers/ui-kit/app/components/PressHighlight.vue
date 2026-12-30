<script setup lang="ts">
/**
 * Highlights its parent while it's pressed, like native Apple controls do. Rendered only
 * while shown or fading out.
 *
 * Must be a direct child of the pressable element, which has to be positioned
 * (`position: relative` or similar). The highlight takes the parent's text color and
 * border radius. Put it after the content so it's painted over it.
 */
defineProps<{
  /**
   * True while the parent is pressed, see `usePressed`.
   */
  shown: boolean;
}>();
</script>

<template>
  <Transition :leave-active-class="cn.leaveActive" :leave-to-class="cn.leaveTo">
    <!-- Appears instantly on press and fades out on release. -->
    <span v-if="shown" :class="cn.root"/>
  </Transition>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background-color: currentcolor;
    opacity: 0.1;
    pointer-events: none;
  }

  .leaveActive {
    transition: opacity 300ms;

    @include motion.reduced {
      transition: none;
    }
  }

  .leaveTo {
    opacity: 0;
  }
}
</style>
