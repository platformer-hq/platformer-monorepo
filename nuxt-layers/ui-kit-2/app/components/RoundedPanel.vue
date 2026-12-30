<script setup lang="ts">
import type { KnownHtmlTag, Platform } from '~ui-kit-2/types';

/**
 * Platforms an effect applies to: one of them, or `all`.
 */
export type RoundedPanelGlassPlatforms = Platform | 'all';

export interface RoundedPanelProps {
  /**
   * @default 'div'
   */
  as?: KnownHtmlTag;
  /**
   * Platforms to apply the liquid glass effect on.
   */
  glass?: RoundedPanelGlassPlatforms;
}

withDefaults(defineProps<RoundedPanelProps>(), { as: 'div' });

const element = useTemplateRef<HTMLElement>('element');

const cn = useCssModule('cn');

const glassClasses: Record<RoundedPanelGlassPlatforms, string | undefined> = {
  all: cn.rootGlassAll,
  apple: cn.rootGlassApple,
  common: cn.rootGlassCommon,
};

defineExpose({ element });
</script>

<template>
  <component :is="as" ref="element" :class="[cn.root, glass && glassClasses[glass]]">
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components.rounded-panel {
  .root {
    @include platform.apple {
      border-radius: 26px;
    }

    @include platform.common {
      border-radius: 16px;
    }
  }

  .rootGlassAll {
    @include effects.glass;
  }

  .rootGlassApple {
    @include platform.apple {
      @include effects.glass;
    }
  }

  .rootGlassCommon {
    @include platform.common {
      @include effects.glass;
    }
  }
}
</style>
