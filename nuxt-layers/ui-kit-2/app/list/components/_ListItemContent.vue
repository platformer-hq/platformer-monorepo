<script setup lang="ts">
// The content of a list item root, laid out by its `root` mixin from _list-item.scss.
import type { AnyColor, Platform } from '~ui-kit-2/types';

import ListItemBody from './ListItemBody.vue';
import ListItemBodyLeft from './ListItemBodyLeft.vue';
import { provideListItemOptions } from './_provider';

export interface ListItemContentProps {
  /**
   * True if the item has a large size.
   */
  large?: boolean;
  /**
   * Platforms to show the separator on: one of them, `all`, or `false` to hide it.
   * @default 'apple'
   */
  separator?: Platform | 'all' | false;
  /**
   * @default 'section-separator'
   */
  separatorColor?: AnyColor;
}

export interface ListItemContentSlots {
  left(): unknown;
  body(): unknown;
  bodyLeft(): unknown;
  bodyLeftInput(): unknown;
  bodyLeftLabel(): unknown;
  bodyLeftSubtitle(): unknown;
  bodyRight(): unknown;
}

const props = withDefaults(defineProps<ListItemContentProps>(), {
  separator: 'apple',
  separatorColor: 'section-separator',
});
defineSlots<ListItemContentSlots>();

provideListItemOptions({
  large: computed(() => props.large),
  separator: computed(() => props.separator),
  separatorColor: computed(() => props.separatorColor),
});

const bodyLeftSlots = [
  { id: 'bodyLeftInput', name: 'input' },
  { id: 'bodyLeftLabel', name: 'label' },
  { id: 'bodyLeftSubtitle', name: 'subtitle' },
] as const;
</script>

<template>
  <slot name="left"/>
  <slot name="body">
    <ListItemBody>
      <template #left>
        <slot name="bodyLeft">
          <ListItemBodyLeft v-if="bodyLeftSlots.some(s => s.id in $slots)">
            <template
              v-for="{ id, name } in bodyLeftSlots.filter(s => s.id in $slots)"
              :key="id"
              #[name]
            >
              <slot :name="id"/>
            </template>
          </ListItemBodyLeft>
        </slot>
      </template>
      <template v-if="'bodyRight' in $slots" #right>
        <slot name="bodyRight"/>
      </template>
    </ListItemBody>
  </slot>
</template>
