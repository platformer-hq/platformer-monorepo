<script setup lang="ts">
import { hapticSelectionChanged } from '~ui-kit-2/_haptics';
import { useToggleAnimation } from '~ui-kit-2/composables/useToggleAnimation';

export interface SwitchProps {
  disabled?: boolean;
  /**
   * Names the switch when no visible text does.
   */
  ariaLabel?: string;
  /**
   * Id of the element with the visible text that names the switch, such as the label of
   * the list item it's in.
   */
  ariaLabelledby?: string;
  /**
   * Id of the element that describes what the switch does.
   */
  ariaDescribedby?: string;
}

defineProps<SwitchProps>();

const checked = defineModel<boolean>('checked', { default: false });

// The glass the knob turns into while it moves.
const glass = {
  backgroundColor: 'color-mix(in srgb, var(--button-text-color) 30%, transparent)',
  transform: 'scale(1.4)',
};

useToggleAnimation(useTemplateRef('knob'), checked, {
  duration: 350,
  // The positions are the ones of `.knob` and `.knobChecked`, overshot by 2px.
  keyframes: [
    { left: '2px', offset: 0 },
    { left: '0', offset: 0.1 },
    { offset: 0.2, ...glass },
    {
      backdropFilter: 'blur(2px) contrast(150%) brightness(150%)',
      offset: 0.5,
      transform: 'scale(1.6)',
    },
    { offset: 0.8, ...glass },
    { left: '25px', offset: 0.9 },
    { left: '23px', offset: 1 },
  ],
  platform: 'apple',
});
</script>

<template>
  <label :class="[cn.root, checked && cn.rootChecked, disabled && cn.rootDisabled]">
    <input
      v-model="checked"
      :class="cn.input"
      :disabled
      type="checkbox"
      role="switch"
      :aria-label
      :aria-labelledby
      :aria-describedby
      @change="hapticSelectionChanged()"
    >
    <!-- The track of common platforms and the marks of Apple ones: styles hide the odd ones. -->
    <span :class="[cn.track, checked && cn.trackChecked]"/>
    <span :class="[cn.mark, cn.markOn, checked && cn.markVisible]"/>
    <span :class="[cn.mark, cn.markOff, !checked && cn.markVisible]"/>
    <span ref="knob" :class="[cn.knob, checked && cn.knobChecked]"/>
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
    border-radius: 1000px;

    @include platform.common {
      width: 32px;
      height: 16px;
      transition: opacity 300ms;
    }

    @include platform.apple {
      width: 64px;
      height: 28px;
      background: var(--secondary-fill-bg-color);
      transition: 350ms ease;
      transition-property: background-color, opacity;
    }

    @include motion.reduced {
      transition: none;
    }

    // The input is hidden, so the ring is drawn around the whole switch.
    &:has(:focus-visible) {
      @include a11y.focusRing(2px);
    }
  }

  .rootChecked {
    @include platform.apple {
      background: var(--button-confirm-color);
    }
  }

  .rootDisabled {
    cursor: default;
    opacity: 0.5;
  }

  // Hidden visually only, so it stays focusable and is announced as a switch.
  .input {
    @include a11y.visuallyHidden;
  }

  .track {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    background: var(--hint-color);

    // Cuts out the place of the knob, which has no fill.
    mask-image: radial-gradient(circle 9px, transparent 100%, currentcolor 100%);
    mask-size: 300% 100%;
    mask-repeat: no-repeat;
    mask-position: -39.5px center;
    transition: 300ms;
    transition-property: background-color, mask-position;

    @include motion.reduced {
      transition: none;
    }

    @include platform.apple {
      display: none;
    }
  }

  .trackChecked {
    background: var(--button-color);
    mask-position: -23px center;
  }

  .mark {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    opacity: 0;
    transition: opacity 350ms ease-out 100ms;

    @include motion.reduced {
      transition: none;
    }

    @include platform.common {
      display: none;
    }
  }

  .markOn {
    left: 13px;
    width: 1px;
    height: 10px;
    background: var(--switch-mark-color);
  }

  .markOff {
    right: 8px;
    width: 10px;
    height: 10px;
    border: 1.5px solid var(--subtitle-text-color);
    border-radius: 50%;
  }

  .markVisible {
    opacity: 1;
  }

  .knob {
    position: absolute;

    @include platform.common {
      top: -1px;
      left: -1px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      outline: 2px solid var(--hint-color);
      transition: 300ms;
      transition-property: left, outline-color;
    }

    // Moved by the animation, not by a transition.
    @include platform.apple {
      top: 2px;
      bottom: 2px;
      left: 2px;
      width: 39px;
      border-radius: 1000px;
      background: var(--button-text-color);

      @include effects.glassBoxShadow;
    }

    @include motion.reduced {
      transition: none;
    }
  }

  .knobChecked {
    @include platform.common {
      left: 17px;
      outline-color: var(--button-color);
    }

    @include platform.apple {
      left: 23px;
    }
  }
}
</style>
