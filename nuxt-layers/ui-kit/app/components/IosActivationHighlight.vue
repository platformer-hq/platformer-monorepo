<script setup lang="ts">
defineProps<{ show?: boolean }>();
</script>

<template>
  <Transition :leave-active-class="cn.leaveActive" :leave-to-class="cn.leaveTo">
    <span v-if="show" key="active" :class="cn.root"/>
  </Transition>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    background: currentcolor;
    position: absolute;
    inset: 0;
    border-radius: inherit;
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
