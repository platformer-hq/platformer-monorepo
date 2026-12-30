<script setup lang="ts">
import { hapticFeedback } from '@tma.js/sdk-vue';

defineProps<{
  disabled?: boolean;
}>();

const checked = defineModel<boolean>('checked', { default: false });
</script>

<template>
  <label :class="[cn.root, disabled && cn.rootDisabled]">
    <input
      v-show="false"
      v-model="checked"
      :disabled
      type="checkbox"
      @change="hapticFeedback.isSupported() && hapticFeedback.selectionChanged()"
    >
    <span :class="[cn.track, checked && cn.trackChecked]"/>
    <span :class="[cn.knob, checked && cn.knobChecked]" />
  </label>
</template>

<style lang="scss" module="cn">
@use "~scss/mixins";

@layer components {
  .root {
    display: inline-block;
    height: 16px;
    width: 32px;
    position: relative;
    transition: 300ms;

    @include mixins.clickable;
  }

  .rootDisabled {
    cursor: default;
    opacity: 0.5;
  }

  .track {
    display: block;
    height: 100%;
    width: 100%;
    border-radius: 100px;
    background: var(--tgui-switch-android-bg);
    transition: 300ms;
    mask-image: radial-gradient(circle 9px, transparent 100%, currentcolor 100%);
    mask-size: 300% 100%;
    mask-repeat: no-repeat;
    mask-position: -39.5px center;
  }

  .trackChecked {
    background: var(--tgui-switch-android-checked-bg);
    mask-position: -23px center;
  }

  .knob {
    position: absolute;
    left: -1px;
    top: -1px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    outline: 2px solid var(--tgui-switch-android-knob-color);
    transition: left 300ms;
  }

  .knobChecked {
    left: 17px;
    outline-color: var(--tgui-switch-android-knob-checked-color);
  }
}
</style>
