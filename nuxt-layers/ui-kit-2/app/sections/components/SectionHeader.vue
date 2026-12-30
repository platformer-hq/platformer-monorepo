<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit-2/types';
import VTypo from '~ui-kit-2/typography/components/VTypo.vue';

export type SectionHeaderVariant = 'headline' | 'default';

export interface SectionHeaderProps {
  /**
   * @default 'default'
   */
  variant?: SectionHeaderVariant;
  /**
   * The tag of the title, such as `h2` when the header titles a section of the page.
   * @default 'p'
   */
  titleAs?: KnownHtmlTag;
}

withDefaults(defineProps<SectionHeaderProps>(), { titleAs: 'p', variant: 'default' });
defineSlots<{
  default(): unknown;
  right(): unknown;
}>();

const cn = useCssModule('cn');

// The default variant is styled by the root itself.
const variantClasses: Record<SectionHeaderVariant, string | undefined> = {
  default: undefined,
  headline: cn.rootHeadline,
};
</script>

<template>
  <div :class="[cn.root, variantClasses[variant], $slots.right && cn.rootWithRight]">
    <VTypo
      :as="titleAs"
      :variant="variant === 'headline'
        ? { apple: 'title3', common: 'title2' }
        : { apple: 'body', common: 'subheadline1' }"
      weight="semibold"
    >
      <slot/>
    </VTypo>
    <slot name="right"/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    color: var(--section-header-text-color);

    @include platform.apple {
      padding: 10px 16px;
    }

    @include platform.common {
      padding: 16px 20px 6px;
    }
  }

  .rootHeadline {
    color: var(--text-color);

    @include platform.apple {
      padding: 8px 16px 12px;
    }

    @include platform.common {
      padding: 20px 20px 8px;
    }
  }

  .rootWithRight {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }
}
</style>
