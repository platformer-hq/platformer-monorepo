<script lang="ts" setup>
export interface TextFieldIosProps {
  /**
   * @default 'var(--tgui-text-field-ios-bg-color)'
   */
  bgColor?: string;
  /**
   * @default 'var(--tgui-text-field-ios-text-color)'
   */
  textColor?: string;
  rounded?: boolean;
  elevated?: boolean;
}

defineProps<TextFieldIosProps>();
defineSlots<{
  left(): unknown;
  input(): unknown;
  right(): unknown;
}>();

</script>

<template>
  <label
    :class="[
      cn.root,
      rounded && cn.rootRounded,
      !!$slots.left && cn.rootWithLeft,
      elevated && cn.rootElevated,
    ]"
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
    background-color: var(--tgui-text-field-ios-bg-color);
    color: var(--tgui-text-field-ios-text-color);
    border-radius: 16px;
    height: 44px;
    padding-inline: 16px;
    overflow: hidden;
  }

  .rootElevated {
    box-shadow: var(--tgui-elevated-box-shadow);
  }

  .rootRounded {
    border-radius: 1000px;
  }

  .rootWithLeft {
    grid-template-columns: auto 1fr;
  }
}
</style>
