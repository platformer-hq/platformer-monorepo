<script setup lang="ts">
import type { KnownHtmlTag } from '~ui-kit/types';

import { provideListItemOptions } from './_provider.js';

export type ListAndroidItemVariant = 'regular' | 'accent' | 'destructive' | 'placeholder';

const props = withDefaults(defineProps<{
  /**
   * @default 'li'
   */
  as?: KnownHtmlTag;
  /**
   * True if the element is clickable. This will add some additional visual changes to the element.
   */
  clickable?: boolean;
  /**
   * True if the item has a large size.
   */
  large?: boolean;
  /**
   * Visual variant.
   * @default 'regular'
   */
  variant?: ListAndroidItemVariant;
}>(), {
  as: 'li',
  large: false,
  variant: 'regular',
});
defineSlots<{
  left(): unknown;
  body(): unknown;
  bodyLeft(): unknown;
  bodyLeftInput(): unknown;
  bodyLeftLabel(): unknown;
  bodyLeftSubtitle(): unknown;
  bodyRight(): unknown;
}>();

const cn = useCssModule('cn');

const variantClasses: Record<ListAndroidItemVariant, string | undefined> = {
  accent: cn.rootAccent,
  destructive: cn.rootDestructive,
  placeholder: cn.rootPlaceholder,
  regular: cn.rootRegular,
};

provideListItemOptions({
  large: computed(() => props.large),
});

const bodyLeftSlots = [
  { id: 'bodyLeftInput', name: 'input' },
  { id: 'bodyLeftLabel', name: 'label' },
  { id: 'bodyLeftSubtitle', name: 'subtitle' },
] as const;

const rootRef = useTemplateRef<HTMLElement>('root');
useRipples({
  clickRef: rootRef,
  containerRef: rootRef,
  enabled: () => props.clickable,
});
</script>

<template>
  <component
    :is="as"
    ref="root"
    :class="[
      cn.root,
      variantClasses[variant],
      large ? cn.rootLarge : cn.rootSmall,
      clickable && cn.rootClickable,
      !$slots.left && cn.rootNoLeft,
    ]"
  >
    <slot name="left"/>
    <slot name="body">
      <ListAndroidItemBody>
        <template #left>
          <slot name="bodyLeft">
            <ListAndroidItemBodyLeft v-if="bodyLeftSlots.some(s => s.id in $slots)">
              <template
                v-for="{id, name} in bodyLeftSlots.filter(s => s.id in $slots)"
                :key="id"
                #[name]
              >
                <slot :name="id" />
              </template>
            </ListAndroidItemBodyLeft>
          </slot>
        </template>
        <template v-if="'bodyRight' in $slots" #right>
          <slot name="bodyRight"/>
        </template>
      </ListAndroidItemBody>
    </slot>
  </component>
</template>

<style lang="scss" module="cn">
@use "~scss/mixins";

@layer components {
  .root {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: auto 1fr;
    padding: 0 0 0 20px;
    background: transparent;
    overflow: hidden;
    position: relative;
    transition: 300ms ease-out;
  }

  .rootNoLeft {
    grid-template-columns: 1fr;
  }

  .rootClickable {
    @include mixins.clickable;
  }

  .rootSmall {
    min-height: 50px;
  }

  .rootLarge {
    min-height: 58px;
  }

  .rootRegular {
    color: var(--tgui-list-android-item-regular-color);
  }

  .rootDestructive {
    color: var(--tgui-list-android-item-destructive-color);
  }

  .rootAccent {
    color: var(--tgui-list-android-item-accent-color);
  }

  .rootPlaceholder {
    color: var(--tgui-list-android-item-placeholder-color);
  }
}
</style>
