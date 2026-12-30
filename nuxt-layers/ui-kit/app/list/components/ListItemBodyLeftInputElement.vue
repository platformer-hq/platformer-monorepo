<script setup lang="ts">
import { onClickOutside, useTextareaAutosize } from '@vueuse/core';

import { useTypo } from '~ui-kit/typography/composables/useTypo';

const props = defineProps<{
  multiline?: boolean;
  /**
   * Minimum amount of lines the input should have. Works only when `multiline` is true.
   */
  minLines?: number;
}>();

const model = defineModel<string | undefined>({ default: '' });
const input = useTemplateRef<HTMLInputElement | HTMLTextAreaElement>('input');
const typo = useTypo({ variant: 'body' });

useTextareaAutosize({
  // `multiline` rather than `instanceof` tells the element: DOM classes don't exist when
  // prerendering.
  element: computed(() => (
    props.multiline ? input.value as HTMLTextAreaElement | null ?? undefined : undefined
  )),
  input: computed(() => model.value || ''),
});

// Telegram for iOS and Android keep the focus on the input after a tap outside of it.
onClickOutside(input, () => {
  input.value?.blur();
});

const onInput = (event: Event) => {
  model.value = (event.target as HTMLInputElement | HTMLTextAreaElement).value;
};

defineExpose({ input });
</script>

<template>
  <component
    :is="multiline ? 'textarea' : 'input'"
    ref="input"
    :class="[cn.root, minLines && cn.rootWithMinLines, typo.classes]"
    :style="[typo.style, { '--list-item-body-left-input-element-min-lines': minLines }]"
    :value="model"
    @input="onInput"
  />
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: block;
    width: 100%;
    padding-block: 15px;
    outline: none;
    color: var(--text-color);
    appearance: none;
    resize: none;

    @include mixins.hideScrollbar;

    &::-webkit-inner-spin-button {
      margin: 0;
      appearance: none;
    }

    &::-webkit-outer-spin-button {
      margin: 0;
      appearance: none;
    }

    &:disabled,
    &::placeholder {
      color: var(--hint-color);
    }
  }

  .rootWithMinLines {
    min-height: calc(var(--list-item-body-left-input-element-min-lines) * 1lh + 30px);
  }
}
</style>
