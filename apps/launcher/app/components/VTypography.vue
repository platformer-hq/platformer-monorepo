<script setup lang="ts">
import { TypographyAndroid, TypographyIos } from '#components';
import type { KnownHtmlTag } from '~ui-kit/types';

const { as = 'p' } = defineProps<{
  /**
   * @default 'p'
   */
  as?: KnownHtmlTag;
  variant?: 'heading' | 'body' | 'footnote';
  weight?: 'regular' | 'semibold';
}>();

const cn = useCssModule('cn');

const variantClasses: Record<'heading' | 'body' | 'footnote', string | undefined> = {
  body: cn.rootBody,
  footnote: cn.rootFootnote,
  heading: cn.rootHeading,
};

const weightClasses: Record<'regular' | 'semibold', string | undefined> = {
  regular: cn.rootRegular,
  semibold: cn.rootSemibold,
};

const platformClasses: Record<'ios' | 'android', string | undefined> = {
  android: cn.rootAndroid,
  ios: cn.rootIos,
};
const platform = usePlatform();
</script>

<template>
  <component
    :is="platform === 'ios' ? TypographyIos : TypographyAndroid"
    :as
    :class="[
      cn.root,
      variant && variantClasses[variant],
      weight && weightClasses[weight],
      platformClasses[platform],
    ]"
  >
    <slot/>
  </component>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    margin: 0;
  }

  .rootFootnote {
    font-size: 13px;
    line-height: 16px;
    font-weight: 400;
  }

  .rootBody {
    font-size: 16px;
    line-height: 20px;
    font-weight: 400;
  }

  .rootHeading {
    line-height: 26px;
    font-size: 22px;
    font-weight: 600;
  }

  .rootRegular {
    font-weight: 400;
  }

  .rootSemibold {
    font-weight: 600;
  }

  .rootIos {
    font-family: -apple-system, "SF Pro", BlinkMacSystemFont, "Helvetica Neue", sans-serif;
  }

  .rootAndroid {
    font-family: Roboto, "Segoe UI", "Helvetica Neue", sans-serif;
  }
}
</style>
