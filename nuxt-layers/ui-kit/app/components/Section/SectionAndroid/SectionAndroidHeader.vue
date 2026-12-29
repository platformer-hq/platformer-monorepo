<script setup lang="ts">
export type SectionHeaderAndroidVariant = 'headline' | 'default';
export interface SectionHeaderAndroidProps {
  /**
   * @default 'default'
   */
  variant?: SectionHeaderAndroidVariant;
}

const { variant = 'default' } = defineProps<SectionHeaderAndroidProps>();
const cn = useCssModule('cn');

const variantClasses: Record<SectionHeaderAndroidVariant, string | undefined> = {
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
    <TypographyAndroid
      :variant="variant === 'headline' ? 'title2' : 'subheadline1'"
      weight="medium"
    >
      <slot/>
    </TypographyAndroid>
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
    padding: 16px 20px 6px;
    color: var(--tgui-section-android-header-default-color);
  }

  .rootHeadline {
    padding: 20px 20px 8px;
    color: var(--tgui-section-android-header-headline-color);
  }
}
</style>
