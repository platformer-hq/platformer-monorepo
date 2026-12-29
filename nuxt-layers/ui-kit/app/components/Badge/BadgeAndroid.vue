<script setup lang="ts">
export interface BadgeAndroidProps {
  palette?: (
    'filled' | 'gray' | 'overlay' | 'outlined' | 'tinted-blue' | 'tinted-green' | 'tinted-red'
  );
  /**
   * @default 'xs'
   */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: boolean;
  glass?: boolean;
}

withDefaults(defineProps<BadgeAndroidProps>(), { size: 'xs' });
const cn = useCssModule('cn');

const paletteClasses: Record<NonNullable<BadgeAndroidProps['palette']>, string | undefined> = {
  filled: cn.rootFilled,
  gray: cn.rootGray,
  outlined: cn.rootOutlined,
  overlay: cn.rootOverlay,
  'tinted-blue': cn.rootTintedBlue,
  'tinted-green': cn.rootTintedGreen,
  'tinted-red': cn.rootTintedRed,
};

const sizeClasses: Record<NonNullable<BadgeAndroidProps['size']>, string | undefined> = {
  lg: cn.rootLg,
  md: cn.rootMd,
  sm: cn.rootSm,
  xl: cn.rootXl,
  xs: cn.rootXs,
};
</script>

<template>
  <TypographyAndroid
    :class="[cn.root, palette && paletteClasses[palette], sizeClasses[size], glass && cn.rootGlass]"
    as="label"
    :variant="({
      xs: 'caption2',
      sm: 'caption2',
      md: 'footnote',
      lg: 'subheadline2',
      xl: 'subheadline1',
    } as const)[size]"
    weight="medium"
  >
    <slot/>
  </TypographyAndroid>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    border-radius: 5px;
    display: inline-block;
    vertical-align: middle;
  }

  .rootGlass {
    box-shadow: var(--tgui-elevated-box-shadow);
  }

  .rootFilled {
    background-color: var(--tgui-badge-android-filled-bg-color);
    color: var(--tgui-badge-android-filled-text-color);
    border: 1px solid var(--tgui-badge-android-filled-border-color);
  }

  .rootGray {
    background-color: var(--tgui-badge-android-gray-bg-color);
    color: var(--tgui-badge-android-gray-text-color);
    border: 1px solid var(--tgui-badge-android-gray-border-color);
  }

  .rootOverlay {
    background-color: var(--tgui-badge-android-overlay-bg-color);
    color: var(--tgui-badge-android-overlay-text-color);
    border: 1px solid var(--tgui-badge-android-overlay-border-color);
  }

  .rootOutlined {
    background-color: var(--tgui-badge-android-outlined-bg-color);
    color: var(--tgui-badge-android-outlined-text-color);
    border: 1px solid var(--tgui-badge-android-outlined-border-color);
  }

  .rootTintedBlue {
    background-color: var(--tgui-badge-android-tinted-blue-bg-color);
    color: var(--tgui-badge-android-tinted-blue-text-color);
    border: 1px solid var(--tgui-badge-android-tinted-blue-border-color);
  }

  .rootTintedGreen {
    background-color: var(--tgui-badge-android-tinted-green-bg-color);
    color: var(--tgui-badge-android-tinted-green-text-color);
    border: 1px solid var(--tgui-badge-android-tinted-green-border-color);
  }

  .rootTintedRed {
    background-color: var(--tgui-badge-android-tinted-red-bg-color);
    color: var(--tgui-badge-android-tinted-red-text-color);
    border: 1px solid var(--tgui-badge-android-tinted-red-border-color);
  }

  .rootXs {
    padding: 2px 4px 1px;
  }

  .rootSm {
    padding: 4px 4px 3px;
  }

  .rootMd {
    padding: 2px 4px;
  }

  .rootLg {
    padding: 3px 4px;
  }

  .rootXl {
    padding: 3px 4px;
  }
}
</style>
