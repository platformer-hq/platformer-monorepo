<script lang="ts" setup>
defineProps<{
  /**
   * @default 'var(--tgui-text-field-android-bg-color)'
   */
  bgColor?: string;
  /**
   * @default 'var(--tgui-text-field-android-text-color)'
   */
  textColor?: string;
}>();
defineSlots<{
  left(): unknown;
  input(): unknown;
  right(): unknown;
}>();

</script>

<template>
  <label
    :class="[cn.root, !!$slots.left && cn.rootWithLeft]"
    :style="{ backgroundColor: bgColor, color: textColor }"
  >
    <slot name="left"/>
    <slot name="input"/>
    <slot name="right"/>
  </label>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: grid;
    grid-template-columns: 1fr;
    grid-auto-columns: auto;
    grid-auto-flow: column;
    background-color: var(--tgui-text-field-android-bg-color);
    color: var(--tgui-text-field-android-text-color);
    border-radius: 1000px;
    height: 48px;
    padding-inline: 18px;
    overflow: hidden;
  }

  .rootWithLeft {
    grid-template-columns: auto 1fr;
  }
}
</style>
