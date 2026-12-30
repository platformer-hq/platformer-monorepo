<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit-2/types';
import { useTypo, type UseTypoOptions } from '~ui-kit-2/typography/composables/useTypo';

export interface TypoProps extends UseTypoOptions {
  /**
   * @default 'p'
   */
  as?: KnownHtmlTag;
}

const props = withDefaults(defineProps<TypoProps>(), { as: 'p' });
const element = useTemplateRef<HTMLElement>('element');
const baseAttrs = useTypo(() => props);

defineExpose({ element });
</script>

<template>
  <component :is="as" ref="element" :class="baseAttrs.classes" :style="baseAttrs.style">
    <slot/>
  </component>
</template>
