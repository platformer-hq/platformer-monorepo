<script setup lang="ts">
import { hapticFeedback } from '@tma.js/sdk-vue';
import { usePreferredReducedMotion } from '@vueuse/core';

defineProps<{
  disabled?: boolean;
}>();

const checked = defineModel<boolean>('checked', { default: false });
const checkedInitially = checked.value;

const makeKeyframes = (checked: boolean): Keyframe[] => {
  const leftFrom = '2px';
  const leftTo = '23px';
  const leftDelta = '2px';
  const leftFromWithDelta = `calc(${leftFrom} - ${leftDelta})`;
  const leftToWithDelta = `calc(${leftTo} + ${leftDelta})`;
  const shared2080 = {
    backgroundColor: 'rgba(255,255,255,.3)',
    transform: 'scale(1.4)',
  };
  return [
    { left: checked ? leftFrom : leftTo, offset: 0 },
    { left: checked ? leftFromWithDelta : leftToWithDelta, offset: 0.1 },
    { offset: 0.2, ...shared2080 },
    { backdropFilter: 'blur(2px) contrast(150%) brightness(150%)', offset: 0.5, transform: 'scale(1.6)' },
    { offset: 0.8, ...shared2080 },
    { left: checked ? leftToWithDelta : leftFromWithDelta, offset: 0.9 },
    { left: checked ? leftTo : leftFrom, offset: 1 },
  ];
};

const reducedMotion = usePreferredReducedMotion();
const knob = useTemplateRef('knob');
watch(checked, checked => {
  knob.value?.animate(
    makeKeyframes(checked),
    // The animation always runs, since its last keyframe holds the knob in place.
    { duration: reducedMotion.value === 'reduce' ? 0 : 350, easing: 'linear', fill: 'both' },
  );
});
</script>

<template>
  <label :class="[cn.root, checked && cn.rootChecked, disabled && cn.rootDisabled]">
    <input
      v-model="checked"
      :class="cn.input"
      :disabled
      type="checkbox"
      @change="hapticFeedback.isSupported() && hapticFeedback.selectionChanged()"
    >
    <span :class="[cn.mark, cn.markLeft, checked && cn.markVisible]"/>
    <span :class="[cn.mark, cn.markRight, !checked && cn.markVisible]"/>
    <span
      ref="knob"
      :class="[cn.knob, checkedInitially && cn.knobCheckedInitially]"
    />
  </label>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: inline-block;
    height: 28px;
    width: 64px;
    border-radius: 1000px;
    background: var(--tgui-switch-ios-bg);
    position: relative;
    transition: 350ms ease;

    @include mixins.clickable;

    @include motion.reduced {
      transition: none;
    }

    &:has(:focus-visible) {
      @include a11y.focusRing(2px);
    }
  }

  .rootDisabled {
    cursor: default;
    opacity: 0.5;
  }

  .rootChecked {
    background: var(--tgui-switch-ios-checked-bg);
  }

  // Hidden visually only, so the control stays available from the keyboard.
  .input {
    @include a11y.visuallyHidden;
  }

  .knob {
    position: absolute;
    left: 2px;
    top: 2px;
    bottom: 2px;
    width: 39px;
    border-radius: 1000px;
    transform-origin: center center;
    background: var(--tgui-switch-ios-knob-bg);

    @include effects.glassBoxShadow;
  }

  .knobCheckedInitially {
    left: 23px;
  }

  .mark {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: 350ms ease-out;
    transition-delay: 100ms;

    @include motion.reduced {
      transition: none;
    }
  }

  .markLeft {
    left: 13px;
    width: 1px;
    height: 10px;
    background: var(--tgui-switch-ios-mark-left-color);
  }

  .markRight {
    right: 8px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1.5px solid var(--tgui-switch-ios-mark-right-color);
  }

  .markVisible {
    opacity: 1;
  }
}
</style>
