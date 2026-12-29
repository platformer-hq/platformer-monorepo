<script setup lang="ts">
export type SectionHeaderIosVariant = 'headline' | 'default';
export interface SectionHeaderIosProps {
  /**
   * @default 'default'
   */
  variant?: SectionHeaderIosVariant;
}

const { variant = 'default' } = defineProps<SectionHeaderIosProps>();
const cn = useCssModule('cn');

const variantClasses: Record<SectionHeaderIosVariant, string | undefined> = {
  default: cn.rootDefault,
  headline: cn.rootHeadline,
};

defineSlots<{
  default(): unknown;
  right(): unknown;
}>();
</script>

<template>
  <div :class="[!!$slots.right && cn.rootWithRight, variantClasses[variant]]">
    <TypographyIos :variant="variant === 'headline' ? 'title3' : 'body'" weight="semibold">
      <slot/>
    </TypographyIos>
    <slot name="right"/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .rootWithRight {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
  }

  .rootDefault {
    padding: 10px 16px;
    color: var(--tgui-section-ios-header-default-color);
  }

  .rootHeadline {
    padding: 8px 16px 12px;
    color: var(--tgui-section-ios-header-headline-color);
  }
}
</style>
