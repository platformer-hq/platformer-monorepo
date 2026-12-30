<script setup lang="ts">
import type { Platform } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

import { injectListItemOptions } from './_provider';

defineSlots<{
  left(): unknown;
  right(): unknown;
}>();

const { large, separator, separatorColor } = injectListItemOptions();

const cn = useCssModule('cn');

const separatorClasses: Record<Platform | 'all', string | undefined> = {
  all: cn.rootSeparatorAll,
  apple: cn.rootSeparatorApple,
  common: cn.rootSeparatorCommon,
};
</script>

<template>
  <div
    :class="[
      cn.root,
      large && cn.rootLarge,
      !$slots.right && cn.rootNoRight,
      separator && separatorClasses[separator],
    ]"
    :style="{ '--list-item-separator-color': anyColorToCssColor(separatorColor) }"
  >
    <slot name="left"/>
    <slot name="right"/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 16px;

    @include platform.apple {
      margin-right: 16px;
      min-height: 52px;
    }

    @include platform.common {
      padding-right: 20px;
      min-height: 50px;
    }
  }

  .rootLarge {
    @include platform.common {
      min-height: 58px;
    }
  }

  .rootNoRight {
    grid-template-columns: 1fr;
  }

  .rootSeparatorAll {
    box-shadow: 0 0.5px 0 var(--list-item-separator-color);
  }

  .rootSeparatorApple {
    @include platform.apple {
      box-shadow: 0 0.5px 0 var(--list-item-separator-color);
    }
  }

  .rootSeparatorCommon {
    @include platform.common {
      box-shadow: 0 0.5px 0 var(--list-item-separator-color);
    }
  }
}
</style>
