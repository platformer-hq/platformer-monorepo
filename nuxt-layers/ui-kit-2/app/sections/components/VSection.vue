<script setup lang="ts">
import RoundedPanel from '~ui-kit-2/components/RoundedPanel.vue';
import type { AnyColor, KnownHtmlTag, Platform } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

/**
 * Platforms an effect applies to: one of them, or `all`.
 */
export type SectionListGlassPlatforms = Platform | 'all';

export interface SectionProps {
  /**
   * @default 'section'
   */
  as?: KnownHtmlTag;
  listBgColor?: AnyColor;
  /**
   * Platforms to apply the liquid glass box shadow on. It goes to whatever draws the
   * panel on the platform.
   */
  glass?: SectionListGlassPlatforms;
}

withDefaults(defineProps<SectionProps>(), { as: 'section' });
defineSlots<{
  /**
   * Rendered above the list on Apple platforms and inside it elsewhere.
   */
  header(): unknown;
  default(): unknown;
  footer(): unknown;
}>();
</script>

<template>
  <RoundedPanel
    :as="as"
    :class="cn.root"
    :glass="glass === 'all' || glass === 'common' ? 'common' : undefined"
    :style="{ '--v-section-list-bg': listBgColor && anyColorToCssColor(listBgColor) }"
  >
    <!--
      The header's place differs by platform, but prerendered markup is the same for all
      of them. So the header is rendered once, and the platform decides what draws the
      panel: the section itself with the header on common platforms, the list alone on
      Apple ones.
    -->
    <slot name="header"/>
    <RoundedPanel
      :class="cn.list"
      :glass="glass === 'all' || glass === 'apple' ? 'apple' : undefined"
    >
      <slot/>
    </RoundedPanel>
    <slot name="footer"/>
  </RoundedPanel>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    // Set by the `listBgColor` prop. Reset here, so a nested section doesn't pick up its
    // parent's background.
    --v-section-list-bg: transparent;

    @include platform.common {
      overflow: hidden;
      background: var(--v-section-list-bg);
    }
  }

  .list {
    @include platform.apple {
      overflow: hidden;
      background: var(--v-section-list-bg);
    }
  }
}
</style>
