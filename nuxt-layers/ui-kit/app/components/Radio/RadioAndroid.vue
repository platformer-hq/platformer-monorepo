<script setup lang="ts" generic="T extends string | number | boolean">
import { hapticFeedback } from '@tma.js/sdk-vue';
import { usePreferredReducedMotion } from '@vueuse/core';

const props = defineProps<{
  value: T;
  disabled?: boolean;
}>();

const currentValue = defineModel<T>({ required: true });
const checked = computed(() => currentValue.value === props.value);
const initiallyChecked = checked.value;

const reducedMotion = usePreferredReducedMotion();
const rootRef = useTemplateRef('root');
const innerRef = useTemplateRef('inner');
let rootAnimation: Animation | undefined;
let innerAnimation: Animation | undefined;

watch(checked, () => {
  if (!rootAnimation || !innerAnimation) {
    const uncheckedColor = 'var(--unchecked-color)';
    const checkedColor = 'var(--checked-color)';
    const animationOptions = {
      direction: initiallyChecked ? 'reverse' : 'normal',
      duration: reducedMotion.value === 'reduce' ? 0 : 200,
      easing: 'linear',
      fill: 'both',
    } as const;
    rootAnimation = rootRef.value!.animate({
      borderColor: [uncheckedColor, uncheckedColor, checkedColor],
      padding: ['0px', '0px', '2px'],
      transform: ['scale(1)', 'scale(0.8)', 'scale(1)'],
    }, animationOptions);
    innerAnimation = innerRef.value!.animate({
      borderColor: [uncheckedColor, uncheckedColor, checkedColor],
      boxShadow: [
        `0 0 0 0 ${uncheckedColor} inset`,
        `0 0 0 8px ${uncheckedColor} inset`,
        `0 0 0 6px ${checkedColor} inset`,
      ],
    }, animationOptions);
  } else {
    rootAnimation.reverse();
    innerAnimation.reverse();
  }
});
</script>

<template>
  <label ref="root" :class="[cn.root, checked && cn.rootChecked]">
    <input
      v-model="currentValue"
      :class="cn.input"
      :value
      :disabled
      type="radio"
      @change="hapticFeedback.isSupported() && hapticFeedback.selectionChanged()"
    >
    <span ref="inner" :class="[cn.inner, checked && cn.innerChecked]"/>
  </label>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    --unchecked-color: var(--tgui-radio-android-color);
    --checked-color: var(--tgui-radio-android-checked-color);

    @include mixins.clickable;

    display: inline-block;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid var(--unchecked-color);
    position: relative;
    box-sizing: border-box;

    &:has(:focus-visible) {
      @include a11y.focusRing(2px);
    }
  }

  .rootChecked {
    padding: 2px;
    border-color: var(--checked-color);
  }

  // Hidden visually only, so the control stays available from the keyboard.
  .input {
    @include a11y.visuallyHidden;
  }

  .inner {
    display: block;
    border-radius: 50%;
    height: 100%;
  }

  .innerChecked {
    box-shadow: 0 0 0 6px var(--checked-color) inset;
  }
}
</style>
