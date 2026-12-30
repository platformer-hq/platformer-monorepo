<script setup lang="ts" generic="T extends string | number | boolean">
import { hapticSelectionChanged } from '~ui-kit-2/_haptics';
import { usePressed } from '~ui-kit-2/composables/usePressed';
import { useToggleAnimation } from '~ui-kit-2/composables/useToggleAnimation';
import type { AnyColor } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

const props = withDefaults(defineProps<{
  value: T;
  disabled?: boolean;
  /**
   * Name shared by the radios of a group. With it arrow keys move between them, and the group
   * takes a single tab stop.
   */
  name?: string;
  /**
   * Color of the ring while unchecked.
   * @default 'hint'
   */
  uncheckedColor?: AnyColor;
  /**
   * Color of the radio while checked: the ring and the dot, or the fill on Apple platforms.
   * @default 'button'
   */
  checkedColor?: AnyColor;
  /**
   * Color of the checkmark on Apple platforms.
   * @default 'button-text'
   */
  checkmarkColor?: AnyColor;
  /**
   * Names the radio when no visible text does.
   */
  ariaLabel?: string;
  /**
   * Id of the element with the visible text that names the radio, such as the label of the
   * list item it's in.
   */
  ariaLabelledby?: string;
  /**
   * Id of the element that describes the option.
   */
  ariaDescribedby?: string;
}>(), {
  checkedColor: 'button',
  checkmarkColor: 'button-text',
  uncheckedColor: 'hint',
});

const currentValue = defineModel<T>({ required: true });
const checked = computed(() => currentValue.value === props.value);

const root = useTemplateRef('root');
const pressed = usePressed(root);

// On common platforms the ring shrinks while filling up, then grows back around the dot. The
// first and the last keyframes are the styles of the unchecked and the checked radio.
const uncheckedValue = 'var(--radio-unchecked-color)';
const checkedValue = 'var(--radio-checked-color)';
useToggleAnimation(root, checked, {
  duration: 200,
  keyframes: {
    borderColor: [uncheckedValue, uncheckedValue, checkedValue],
    padding: ['0px', '0px', '2px'],
    transform: ['scale(1)', 'scale(0.8)', 'scale(1)'],
  },
  platform: 'common',
});
useToggleAnimation(useTemplateRef('dot'), checked, {
  duration: 200,
  keyframes: {
    boxShadow: [
      `0 0 0 0 ${uncheckedValue} inset`,
      `0 0 0 8px ${uncheckedValue} inset`,
      `0 0 0 6px ${checkedValue} inset`,
    ],
  },
  platform: 'common',
});
</script>

<template>
  <label
    ref="root"
    :class="[
      cn.root,
      checked && cn.rootChecked,
      pressed && !disabled && cn.rootPressed,
      disabled && cn.rootDisabled,
    ]"
    :style="{
      '--radio-checked-color': anyColorToCssColor(checkedColor),
      '--radio-checkmark-color': anyColorToCssColor(checkmarkColor),
      '--radio-unchecked-color': anyColorToCssColor(uncheckedColor),
    }"
  >
    <input
      v-model="currentValue"
      :class="cn.input"
      :value
      :name
      :disabled
      type="radio"
      :aria-label
      :aria-labelledby
      :aria-describedby
      @change="hapticSelectionChanged()"
    >
    <!-- The dot of common platforms and the checkmark of Apple ones: styles hide the odd one. -->
    <span ref="dot" :class="[cn.dot, checked && cn.dotChecked]"/>
    <svg
      :class="[cn.checkmark, checked && cn.checkmarkChecked]"
      width="19"
      height="19"
      viewBox="0 0 16 28"
      fill="none"
      aria-hidden="true"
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
// The components layer lets utilities passed through `class` override these rules.
@layer components {
  .root {
    @include mixins.clickable;

    position: relative;
    display: inline-block;
    flex-shrink: 0;
    border-radius: 50%;

    @include platform.common {
      width: 20px;
      height: 20px;
      border: 2px solid var(--radio-unchecked-color);
    }

    @include platform.apple {
      width: 22px;
      height: 22px;
      box-shadow: inset 0 0 0 1.5px var(--radio-unchecked-color);
      transition: 300ms ease;
      transition-property: transform, box-shadow;
    }

    @include motion.reduced {
      transition: none;
    }

    // The input is hidden, so the ring is drawn around the whole radio.
    &:has(:focus-visible) {
      @include a11y.focusRing(2px);
    }
  }

  .rootChecked {
    @include platform.common {
      padding: 2px;
      border-color: var(--radio-checked-color);
    }

    @include platform.apple {
      box-shadow: inset 0 0 0 11px var(--radio-checked-color);
    }
  }

  .rootPressed {
    @include platform.apple {
      transform: scale(0.9);
    }
  }

  .rootDisabled {
    cursor: default;
    opacity: 0.5;
  }

  // Hidden visually only, so it stays focusable and is announced as a radio.
  .input {
    @include a11y.visuallyHidden;
  }

  .dot {
    display: block;
    height: 100%;
    border-radius: 50%;

    @include platform.apple {
      display: none;
    }
  }

  .dotChecked {
    box-shadow: 0 0 0 6px var(--radio-checked-color) inset;
  }

  .checkmark {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: var(--radio-checkmark-color);
    transition: stroke-dashoffset 300ms ease;
    stroke-dasharray: 100;
    stroke-dashoffset: 100;

    @include motion.reduced {
      transition: none;
    }

    @include platform.common {
      display: none;
    }
  }

  .checkmarkChecked {
    stroke-dashoffset: 78;
  }
}
</style>
