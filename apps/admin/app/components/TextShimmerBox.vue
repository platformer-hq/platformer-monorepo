<script lang="ts" setup>
/**
 * This component is reponsible for displaying a block, notifying the user that the content
 * is loading.
 */
import type { AutoTypographyVariant } from '~auto-components/components/AutoTypography/AutoTypography.vue';
import type { KnownHtmlTag } from '~ui-kit/types';

const { as = 'div', borderRadius = 5 } = defineProps<{
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * Color to apply to the shimmer background.
   * @default 'quaternary'
   */
  color?: 'tertiary' | 'quaternary' | 'transparent';
  /**
   * True if the shimmer should have max-rounded corners.
   */
  rounded?: boolean;
  width?: string | number;
  borderRadius?: string | number;
  margin?: string | number;
  variant?: AutoTypographyVariant;
  display?: string;
}>();

</script>

<template>
  <component
    :is="as"
    class="relative"
    :style="{margin: toPx(margin), width: toPx(width), display}"
  >
    <AutoTypography :variant>
      &nbsp;
    </AutoTypography>
    <ShimmerBox :class="cn.shimmer" :border-radius :rounded :color/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .shimmer {
    position: absolute;
    top: 12.5%;
    bottom: 12.5%;
    width: 100%;
  }
}
</style>
