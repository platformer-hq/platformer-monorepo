<script lang="ts" setup>
import type { KnownHtmlTag } from '~ui-kit/types';

export interface ButtonBaseProps {
  /**
   * @default 'button'
   */
  as?: KnownHtmlTag;
  palette?: 'filled' | 'tinted' | 'plain' | 'gray' | 'disabled' | {
    /**
     * Background color.
     */
    bg?: string;
    /**
     * Text color.
     */
    text?: string;
  };
  /**
   * True if the button should take all available width.
   */
  fullWidth?: boolean;
  /**
   * True if the button is clickable. This makes the button display cursor pointer.
   * @default true
   */
  clickable?: boolean;
}

const { as = 'button', clickable = true } = defineProps<ButtonBaseProps>();

const cn = useCssModule('cn');

const paletteClasses: Record<Extract<ButtonBaseProps['palette'], string>, string | undefined> = {
  disabled: cn.rootDisabled,
  filled: cn.rootFilled,
  gray: cn.rootGray,
  plain: cn.rootPlain,
  tinted: cn.rootTinted,
};
const root = useTemplateRef<HTMLElement>('root');

defineExpose({ element: root });
</script>

<template>
  <component
    :is="as"
    ref="root"
    :class="[
      cn.root,
      fullWidth && cn.rootFullWidth,
      clickable && cn.rootClickable,
      typeof palette === 'string' && paletteClasses[palette],
    ]"
    :style="typeof palette === 'object' ? {background: palette.bg, color: palette.text} : undefined"
  >
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components.button-base {
  .root {
    appearance: none;
    outline: none;
    border: none;
    background: none;
    transition: 200ms ease-out;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    @include mixins.noHighlight;

    @include motion.reduced {
      transition: none;
    }

    &:focus-visible {
      @include a11y.focusRing;
    }
  }

  .rootFullWidth {
    width: 100%;
  }

  .rootClickable {
    @include mixins.clickable;
  }

  .rootFilled {
    background-color: var(--tgui-button-base-filled-bg-color);
    color: var(--tgui-button-base-filled-text-color);
  }

  .rootTinted {
    background-color: var(--tgui-button-base-tinted-bg-color);
    color: var(--tgui-button-base-tinted-text-color);
  }

  .rootPlain {
    background-color: var(--tgui-button-base-plain-bg-color);
    color: var(--tgui-button-base-plain-text-color);
  }

  .rootGray {
    background-color: var(--tgui-button-base-gray-bg-color);
    color: var(--tgui-button-base-gray-text-color);
  }

  .rootDisabled {
    background-color: var(--tgui-button-base-disabled-bg-color);
    color: var(--tgui-button-base-disabled-text-color);
  }
}
</style>
