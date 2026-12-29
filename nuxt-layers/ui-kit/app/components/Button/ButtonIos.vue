<script lang="ts" setup>
import type { ButtonBaseProps } from './ButtonBase.vue';

export interface ButtonIosProps extends ButtonBaseProps {
  /**
   * True if the button is active. This value is used as a default value for
   * the `highlightOnActive` prop.
   */
  active?: boolean;
  /**
   * True if the button should have effect of liquid glass.
   */
  glass?: boolean;
  /**
   * Highlights the button on activation.
   * @default Value of `active` prop if set. True otherwise.
   */
  highlightOnActive?: boolean;
  /**
   * Size variant.
   * @default 'regular'
   */
  variant?: 'regular' | 'small' | 'multiline';
}

const props = withDefaults(defineProps<ButtonIosProps>(), {
  active: undefined,
  clickable: undefined,
  highlightOnActive: undefined,
  variant: 'regular',
});

const basedOnActive = (key: 'highlightOnActive' | 'clickable') => {
  return props[key] ?? props.active ?? true;
};

const pressed = ref(false);

const cn = useCssModule('cn');

const variantClasses: Record<NonNullable<ButtonIosProps['variant']>, string | undefined> = {
  multiline: cn.rootMultiline,
  regular: cn.rootRegular,
  small: cn.rootSmall,
};
</script>

<template>
  <ButtonBase
    :as
    :clickable="basedOnActive('clickable')"
    :palette
    :full-width
    :class="[cn.root, glass && cn.rootGlass, variantClasses[variant]]"
    @pointerdown="pressed = true"
    @pointerup="pressed = false"
    @pointerleave="pressed = false"
    @pointercancel="pressed = false"
  >
    <IosActivationHighlight :show="basedOnActive('highlightOnActive') && pressed"/>
    <slot/>
  </ButtonBase>
</template>

<style lang="scss" module="cn">
@layer components.button {
  .root {
    position: relative;
  }

  .rootGlass {
    box-shadow: var(--tgui-glass-box-shadow);
    backdrop-filter: var(--tgui-glass-backdrop-filter);
  }

  .rootRegular {
    padding: 10px 24px;
    min-height: 50px;
    border-radius: 25px;
  }

  .rootMultiline {
    padding: 8px 24px;
    min-height: 62px;
    border-radius: 16px;
    display: grid;
    align-items: center;
    justify-content: center;
  }

  .rootSmall {
    padding: 4px 12px;
    min-height: 28px;
    border-radius: 1000px;
  }
}
</style>
