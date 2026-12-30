<script setup lang="ts">
import { unrefElement } from '@vueuse/core';
import type { Component, ComponentPublicInstance } from 'vue';

import PressHighlight from '~ui-kit-2/components/PressHighlight.vue';
import { usePressed } from '~ui-kit-2/composables/usePressed';
import { useRipples } from '~ui-kit-2/composables/useRipples';
import type { AnyColor, KnownHtmlTag, Platform } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';
import { getPlatform } from '~ui-kit-2/utils/getPlatform';

/**
 * Platforms an effect applies to: one of them, or `all`.
 */
export type ButtonBaseGlassPlatforms = Platform | 'all';

export type ButtonBasePalette =
  | 'filled'
  | 'tinted'
  | 'plain'
  | 'disabled'
  | {
    bg?: AnyColor;
    text?: AnyColor;
    border?: AnyColor;
  };

export interface ButtonBaseProps {
  /**
   * A tag or a component to render, such as `NuxtLink`. A component must render a single
   * root element.
   * @default 'button'
   */
  as?: KnownHtmlTag | Component;
  /**
   * True to show the pointer cursor and react to presses: highlight on Apple platforms,
   * scale down with a ripple elsewhere.
   * @default true
   */
  active?: boolean;
  /**
   * Scale of the pressed button on common platforms. `none` keeps only the ripples, e.g. for
   * a button too wide to scale down.
   * @default 0.95
   */
  pressedScale?: number | 'none';
  /**
   * @default 'plain'
   */
  palette?: ButtonBasePalette;
  /**
   * Platforms to apply the liquid glass effect on: the box shadow and the backdrop blur.
   */
  glass?: ButtonBaseGlassPlatforms;
  /**
   * True if the button should take all available width.
   */
  fullWidth?: boolean;
}

const props = withDefaults(defineProps<ButtonBaseProps>(), {
  active: true,
  as: 'button',
  palette: 'plain',
  pressedScale: 0.95,
});

const style = computed(() => {
  const { palette } = props;
  return {
    '--button-base-pressed-scale': String(props.pressedScale),
    // Variables rather than the properties themselves, so a class can still override them.
    ...typeof palette === 'string'
      ? undefined
      : {
        '--button-base-bg': palette.bg && anyColorToCssColor(palette.bg),
        '--button-base-border': palette.border && anyColorToCssColor(palette.border),
        '--button-base-text': palette.text && anyColorToCssColor(palette.text),
      },
  };
});

const cn = useCssModule('cn');

const paletteClasses: Record<Extract<ButtonBasePalette, string>, string | undefined> = {
  disabled: cn.rootDisabled,
  filled: cn.rootFilled,
  plain: cn.rootPlain,
  tinted: cn.rootTinted,
};
const glassClasses: Record<ButtonBaseGlassPlatforms, { root?: string; glass?: string }> = {
  all: { glass: cn.glassAll, root: cn.rootGlassAll },
  apple: { glass: cn.glassApple, root: cn.rootGlassApple },
  common: { glass: cn.glassCommon, root: cn.rootGlassCommon },
};

const root = useTemplateRef<HTMLElement | ComponentPublicInstance>('root');
// The root is an element for a tag and a component instance for a component.
const element = computed(() => unrefElement(root));
const ripples = useTemplateRef<HTMLElement>('ripples');
const pressed = usePressed(element);

useRipples({
  container: ripples,
  enabled: () => props.active && getPlatform() === 'common',
  target: element,
});

defineExpose({ element });
</script>

<template>
  <component
    :is="as"
    ref="root"
    :class="[
      cn.root,
      typeof palette === 'string' && paletteClasses[palette],
      glass && glassClasses[glass].root,
      active && cn.rootActive,
      active && pressed && cn.rootPressed,
      fullWidth && cn.rootFullWidth,
    ]"
    :style
  >
    <!-- Clips ripples without clipping the content. -->
    <span ref="ripples" :class="cn.ripples"/>
    <!--
      The glass shadow lives on its own layer, so the root's box-shadow stays free for
      shadows set from outside. The blur stays on the root: on a layer painted over the
      content it would blur the content too.
    -->
    <span v-if="glass" :class="[cn.glass, glassClasses[glass].glass]"/>
    <slot/>
    <PressHighlight :class="cn.pressHighlight" :shown="active && pressed"/>
  </component>
</template>

<style lang="scss" module="cn">
@use "sass:map";

// Modifiers for the string values of `ButtonBasePalette`.
$palettes: (
  "Plain": (bg: transparent, text: var(--accent-text-color)),
  "Filled": (bg: var(--button-color), text: var(--button-text-color)),
  "Tinted": (bg: var(--secondary-accent-color), text: var(--accent-text-color)),
  "Disabled": (bg: var(--button-main-disabled-color), text: var(--text-main-disabled-color)),
);

// Palette colors, set by modifiers or by the custom palette's inline style. Not inherited, so
// a nested button doesn't pick up its parent's colors.
@property --button-base-bg {
  syntax: "<color>";
  inherits: false;
  initial-value: transparent;
}

@property --button-base-border {
  syntax: "<color>";
  inherits: false;
  initial-value: transparent;
}

// Untyped: a typed property needs an initial value, and the one wanted here is the parent's
// color, which `initial-value` can't express. The fallback in `color` provides it instead.
@property --button-base-text {
  syntax: "*";
  inherits: false;
}

// A sublayer of the components layer: utilities passed through `class` override these rules,
// and so do the rules of components built on ButtonBase, which live in the components layer
// itself. Unlike overriding by source order, this holds whatever order the build puts the
// stylesheets in.
@layer components.button-base {
  .root {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 1px solid var(--button-base-border);
    outline: none;
    background-color: var(--button-base-bg);

    // `currentColor` in `color` is the inherited value.
    color: var(--button-base-text, currentColor);
    appearance: none;

    // A button rendered as a link shouldn't open the link preview on long press or be dragged
    // in iOS Safari.
    -webkit-touch-callout: none;
    -webkit-user-drag: none;
    transition-property: color, background-color, border-color, box-shadow, scale, backdrop-filter;
    transition-duration: 200ms;
    transition-timing-function: cubic-bezier(0, 0, 0.2, 1);

    @include motion.reduced {
      transition: none;
    }
  }

  .rootActive {
    cursor: pointer;
  }

  .rootPressed {
    @include platform.common {
      // Set from the `pressedScale` prop.
      scale: var(--button-base-pressed-scale);
    }
  }

  .rootGlassAll {
    @include effects.glassBackdropFilter;
  }

  .rootGlassApple {
    @include platform.apple {
      @include effects.glassBackdropFilter;
    }
  }

  .rootGlassCommon {
    @include platform.common {
      @include effects.glassBackdropFilter;
    }
  }

  .rootFullWidth {
    width: 100%;
  }

  @each $palette, $colors in $palettes {
    .root#{$palette} {
      --button-base-bg: #{map.get($colors, bg)};
      --button-base-text: #{map.get($colors, text)};
    }
  }

  .ripples {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
    pointer-events: none;

    // Apple platforms show a press highlight instead.
    @include platform.apple {
      display: none;
    }
  }

  .glass {
    position: absolute;

    // Covers the root's border, so the highlights sit on the visible edge.
    inset: -1px;
    border-radius: inherit;
    pointer-events: none;
  }

  .glassAll {
    @include effects.glassBoxShadow;
  }

  .glassApple {
    @include platform.apple {
      @include effects.glassBoxShadow;
    }
  }

  .glassCommon {
    @include platform.common {
      @include effects.glassBoxShadow;
    }
  }

  .pressHighlight {
    // Other platforms show ripples instead.
    @include platform.common {
      display: none;
    }
  }
}
</style>
