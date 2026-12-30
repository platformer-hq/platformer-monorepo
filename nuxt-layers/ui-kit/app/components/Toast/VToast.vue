<script setup lang="ts">
// A dark plate with a short message, such as an error of a failed request.
defineSlots<{
  /**
   * The text.
   */
  default(): unknown;
  /**
   * A 28px icon before the text.
   */
  icon?(): unknown;
}>();
</script>

<template>
  <div :class="cn.root">
    <span v-if="$slots.icon" class="shrink-0">
      <slot name="icon"/>
    </span>
    <div :class="cn.text">
      <slot/>
    </div>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 16px;
    min-height: 48px;
    border-radius: 26px;
    background-color: var(--tgui-toast-bg-color);
    color: var(--tgui-toast-text-color);
    backdrop-filter: blur(25px);
  }

  .text {
    flex-grow: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
}
</style>
