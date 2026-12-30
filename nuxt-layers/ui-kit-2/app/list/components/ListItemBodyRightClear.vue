<script setup lang="ts">
import { IconXmark24, IconXmarkFill28 } from '@workspace/icons';

import ButtonBase from '~ui-kit-2/buttons/components/ButtonBase.vue';

defineProps<{
  /**
   * A localized name of the button for screen readers: it only has an icon.
   */
  label: string;
}>();
</script>

<template>
  <ButtonBase type="button" :aria-label="label" :class="cn.root">
    <!-- Both icons are rendered: markup is prerendered without knowing the platform. -->
    <IconXmarkFill28 :size="20" :class="cn.iconApple"/>
    <IconXmark24 :size="20" :class="cn.iconCommon"/>
  </ButtonBase>
</template>

<style lang="scss" module="cn">
@layer components {
  // Overrides `padding`, `border` and `color` of ButtonBase, whose rules are in a sublayer.
  .root {
    border: none;
    border-radius: 1000px;
    color: var(--subtitle-text-color);

    @include platform.apple {
      margin-right: -4px;
      padding: 4px;
    }

    @include platform.common {
      margin-right: -8px;
      padding: 8px;
    }
  }

  .iconApple {
    @include platform.common {
      display: none;
    }
  }

  .iconCommon {
    @include platform.apple {
      display: none;
    }
  }
}
</style>
