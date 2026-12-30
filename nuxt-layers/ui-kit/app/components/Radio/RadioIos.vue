<script setup lang="ts" generic="T extends string | number | boolean">
import { hapticFeedback } from '@tma.js/sdk-vue';

const props = defineProps<{
  value: T;
  disabled?: boolean;
}>();

const currentValue = defineModel<T>({ required: true });
const checked = computed(() => currentValue.value === props.value);
const pressed = usePressed(useTemplateRef('root'));
</script>

<template>
  <label ref="root" :class="[cn.root, checked && cn.rootChecked, pressed && cn.rootPressed]">
    <input
      v-model="currentValue"
      :class="cn.input"
      :value
      :disabled
      type="radio"
      @change="hapticFeedback.isSupported() && hapticFeedback.selectionChanged()"
    >
    <svg
      :class="[cn.icon, checked && cn.iconChecked]"
      width="19"
      height="19"
      viewBox="0 0 16 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1.5 15.5L5.83176 20.7944C5.91474 20.8958 6.07258 20.8866 6.14322 20.7762L14 8.5"
        stroke="currentcolor"
        stroke-width="2.33"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </label>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    @include mixins.clickable;

    display: inline-block;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1.5px var(--tgui-radio-ios-border-color);
    transition: 300ms ease;
    transition-property: transform, box-shadow;
    position: relative;
    box-sizing: border-box;

    --checked-color: var(--tgui-radio-ios-checked-color);

    @include motion.reduced {
      transition: none;
    }

    &:has(:focus-visible) {
      @include a11y.focusRing(2px);
    }
  }

  .rootChecked {
    box-shadow: inset 0 0 0 11px var(--checked-color);
    border-color: var(--checked-color);
  }

  .rootPressed {
    transform: scale(0.9);
  }

  // Hidden visually only, so the control stays available from the keyboard.
  .input {
    @include a11y.visuallyHidden;
  }

  .icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: var(--tgui-radio-ios-icon-color);
    transition: stroke-dashoffset 300ms ease;
    stroke-dasharray: 100;
    stroke-dashoffset: 100;

    @include motion.reduced {
      transition: none;
    }
  }

  .iconChecked {
    stroke-dashoffset: 78;
  }
}
</style>
