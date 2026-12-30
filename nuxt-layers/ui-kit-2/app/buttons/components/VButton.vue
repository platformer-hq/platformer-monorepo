<script setup lang="ts">
import { reactiveOmit } from '@vueuse/core';

import ButtonBase, { type ButtonBaseProps } from '~ui-kit-2/buttons/components/ButtonBase.vue';
import { toCssLength } from '~ui-kit-2/utils/toCssLength';

export type ButtonVariant = 'small' | 'medium' | 'large' | 'multiline';

export interface ButtonProps extends ButtonBaseProps {
  /**
   * Size of the button. `multiline` fits two lines of text.
   * @default 'large'
   */
  variant?: ButtonVariant;
  /**
   * The gap between the `icon` slot and the content. Any CSS length; numbers are pixels.
   * @default 8
   */
  iconGap?: number | string;
}

const props = withDefaults(defineProps<ButtonProps>(), {
  // Undefined rather than false, so ButtonBase applies its own defaults.
  active: undefined,
  fullWidth: undefined,
  iconGap: 8,
  variant: 'large',
});

const slots = defineSlots<{
  /**
   * The content.
   */
  default(): unknown;
  /**
   * An icon before the content, separated from it by `iconGap`. Not laid out for the
   * `multiline` variant.
   */
  icon?(): unknown;
}>();

const baseProps = reactiveOmit(props, 'variant', 'iconGap');

const cn = useCssModule('cn');

const variantClasses: Record<ButtonVariant, string | undefined> = {
  large: cn.rootLarge,
  medium: cn.rootMedium,
  multiline: cn.rootMultiline,
  small: cn.rootSmall,
};

const root = useTemplateRef('root');

defineExpose({ element: computed(() => root.value?.element) });
</script>

<template>
  <ButtonBase
    ref="root"
    v-bind="baseProps"
    :class="[variantClasses[variant], slots.icon && cn.rootWithIcon]"
    :style="slots.icon && { '--v-button-icon-gap': toCssLength(iconGap) }"
  >
    <slot name="icon"/>
    <slot/>
  </ButtonBase>
</template>

<style lang="scss" module="cn">
@layer components {
  // A gap rather than a margin on the icon: it disappears along with the icon, even if the
  // slot renders nothing.
  .rootWithIcon {
    column-gap: var(--v-button-icon-gap);
  }

  // The variants override `padding` and `display` of ButtonBase, whose rules are in a sublayer.
  .rootSmall {
    min-height: 28px;
    border-radius: 1000px;

    @include platform.apple {
      padding: 4px 12px;
    }

    @include platform.common {
      padding: 6px 12px;
    }
  }

  .rootMedium {
    padding: 4px 16px;
    min-height: 34px;
    border-radius: 1000px;
  }

  .rootLarge {
    @include platform.apple {
      padding: 10px 24px;
      min-height: 50px;
      border-radius: 25px;
    }

    @include platform.common {
      padding: 12px 30px 12px 24px;
      min-height: 48px;
      border-radius: 28px;
    }
  }

  .rootMultiline {
    // Stacks the lines; ButtonBase already centers them.
    display: grid;
    border-radius: 16px;

    @include platform.apple {
      padding: 8px 24px;
      min-height: 62px;
    }

    @include platform.common {
      padding: 7px 24px 8px;
      min-height: 58px;
    }
  }
}
</style>
