<script setup lang="ts">
type Size = 'small' | 'large';

withDefaults(defineProps<{
  /**
   * The icon size.
   * - `small` - 28px;
   * - `large` - 40px on Apple platforms, 42px elsewhere.
   * @default 'small'
   */
  size?: Size;
  rounded?: boolean;
}>(), {
  size: 'small',
});

const cn = useCssModule('cn');

const sizeClasses: Record<Size, string | undefined> = {
  large: cn.rootLarge,
  small: cn.rootSmall,
};
</script>

<template>
  <i :class="[cn.root, sizeClasses[size], rounded && cn.rootRounded]">
    <slot/>
  </i>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .rootSmall {
    width: 28px;
    height: 28px;
  }

  .rootLarge {
    @include platform.apple {
      width: 40px;
      height: 40px;
    }

    @include platform.common {
      width: 42px;
      height: 42px;
      margin-left: -6px;
    }
  }

  .rootRounded {
    border-radius: 8px;
  }
}
</style>
