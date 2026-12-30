<script setup lang="ts">
import VTypo from '~ui-kit-2/typography/components/VTypo.vue';

// A dark plate with a short message, such as a confirmation of a saved change.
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
    <span v-if="$slots.icon" :class="cn.icon">
      <slot name="icon"/>
    </span>
    <VTypo :class="cn.text" variant="subheadline2" weight="semibold">
      <slot/>
    </VTypo>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 16px;

    // The height of the icon box, so a toast without an icon is as tall.
    min-height: 48px;
    border-radius: 26px;
    background-color: var(--toast-bg-color);
    color: var(--text-overlay-color);
    backdrop-filter: blur(25px);
  }

  // Narrower than the icon: the icon overflows it by a pixel on each side, as in the design.
  .icon {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 30px;
  }

  .text {
    flex-grow: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
}
</style>
