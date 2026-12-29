<script lang="ts" setup>
import ButtonBase, { type ButtonBaseProps } from './ButtonBase.vue';

export interface ButtonAndroidProps extends ButtonBaseProps {
  /**
   * True if the button is active. This value is used as a default for `pressable`, `ripples`
   * and `clickable` properties.
   */
  active?: boolean;
  /**
   * True if the button is clickable. This makes the button display cursor pointer.
   * @default True if `active` property is omitted or equal to `true`.
   */
  clickable?: boolean;
  /**
   * Scales down the button on activation.
   * @default True if `active` property is omitted or equal to `true`.
   */
  pressable?: boolean;
  /**
   * Adds ripples on touch.
   * @default True if `active` property is omitted or equal to `true`.
   */
  ripples?: boolean;
  /**
   * @default 'regular'
   */
  variant?: 'regular' | 'small' | 'multiline' | 'medium';
}

const props = withDefaults(defineProps<ButtonAndroidProps>(), {
  active: undefined,
  clickable: undefined,
  pressable: undefined,
  ripples: undefined,
  variant: 'regular',
});

const cn = useCssModule('cn');

const variantClasses: Record<NonNullable<ButtonAndroidProps['variant']>, string | undefined> = {
  medium: cn.rootMedium,
  multiline: cn.rootMultiline,
  regular: cn.rootRegular,
  small: cn.rootSmall,
};

const basedOnActive = (key: 'ripples' | 'pressable' | 'clickable') => {
  return props[key] ?? props.active ?? true;
};
const rootRef = useTemplateRef('root');
const pressed = ref(false);
const ripplesRef = computed(() => rootRef.value?.element);

useRipples({
  clickRef: ripplesRef,
  containerRef: ripplesRef,
  enabled: () => basedOnActive('ripples'),
});
</script>

<template>
  <ButtonBase
    ref="root"
    :as
    :clickable="basedOnActive('clickable')"
    :palette
    :full-width
    :class="[
      cn.root,
      basedOnActive('pressable') && pressed && cn.rootPressed,
      variantClasses[variant],
    ]"
    @pointerdown="pressed = true"
    @pointerup="pressed = false"
    @pointerleave="pressed = false"
    @pointercancel="pressed = false"
  >
    <slot/>
  </ButtonBase>
</template>

<style lang="scss" module="cn">
@layer components.button {
  .root {
    position: relative;
    overflow: hidden;
    transition: 300ms ease-out;
  }

  .rootPressed {
    transform: scale(0.95);
  }

  .rootRegular {
    padding: 12px 30px 12px 24px;
    min-height: 48px;
    border-radius: 28px;
  }

  .rootMultiline {
    padding: 7px 24px 8px;
    min-height: 58px;
    border-radius: 16px;
    display: grid;
    align-items: center;
    justify-content: center;
  }

  .rootSmall {
    padding: 6px 12px;
    min-height: 28px;
    border-radius: 1000px;
  }

  .rootMedium {
    padding: 4px 16px;
    min-height: 34px;
    border-radius: 1000px;
  }
}
</style>
