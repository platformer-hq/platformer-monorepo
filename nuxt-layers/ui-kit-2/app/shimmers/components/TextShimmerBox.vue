<script setup lang="ts">
import ShimmerBox, { type ShimmerBoxColor } from '~ui-kit-2/shimmers/components/ShimmerBox.vue';
import type { KnownHtmlTag } from '~ui-kit-2/types';
import type { TypoProps } from '~ui-kit-2/typography/components/VTypo.vue';
import { useTypo } from '~ui-kit-2/typography/composables/useTypo';
import { toCssLength } from '~ui-kit-2/utils/toCssLength';

/**
 * A shimmer standing in for a line of text while it loads: it takes the line height of the
 * typography variant, so swapping it for the text doesn't shift the layout.
 */
export interface TextShimmerBoxProps {
  /**
   * Phrasing content by default, so the box is valid wherever text is, e.g. inside `<p>`.
   * @default 'span'
   */
  as?: KnownHtmlTag;
  /**
   * Typography variant of the replaced text. The inherited font is used when omitted.
   */
  variant?: TypoProps['variant'];
  /**
   * Any CSS length. Numbers are treated as pixels.
   */
  width?: number | string;
  /**
   * Rounds the corners fully, making a pill.
   */
  rounded?: boolean;
  /**
   * Fill color of the box.
   * @default 'quaternary'
   */
  color?: ShimmerBoxColor;
}

const props = withDefaults(defineProps<TextShimmerBoxProps>(), { as: 'span' });
const typo = useTypo(() => ({ variant: props.variant }));
const style = computed(() => ({
  '--text-shimmer-box-width': toCssLength(props.width),
}));
</script>

<template>
  <component :is="as" :class="[cn.root, typo.classes]" :style>
    <!--
      Gives the element the line height of the text. Letters rather than a space: a browser
      only loads a web font once it renders a glyph from it, so the font of the replaced
      text starts loading along with the shimmer and is likely ready when the text shows
      up. A Latin and a Cyrillic one, since fonts are split into subsets by script.
    -->
    <span
      class="invisible overflow-hidden whitespace-nowrap select-none"
      aria-hidden="true"
    >aя</span>
    <span :class="cn.shimmer">
      <ShimmerBox as="span" :class="['size-full', rounded && 'rounded-full']" :color/>
    </span>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: relative;
    display: inline-flex;
    width: var(--text-shimmer-box-width);
  }

  // Leaves a gap above and below, like the space between glyphs and the line box.
  .shimmer {
    position: absolute;
    inset: 12.5% 0;
    overflow: hidden;
    border-radius: 4px;
  }
}
</style>
