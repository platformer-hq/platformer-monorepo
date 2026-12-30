<script setup lang="ts">
import { useElementSize } from '@vueuse/core';

import PageContent from '~ui-kit-2/components/PageContent.vue';
import { useToastsStore } from '~ui-kit-2/toasts/stores/useToastsStore';
import type { AnyColor } from '~ui-kit-2/types';
import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

export interface PageBottomBarProps {
  /**
   * The page background: the content scrolled under the bar fades into it. Without it the bar
   * has no background.
   */
  fadeColor?: AnyColor;
}

/**
 * Bottom bar of a page, as wide as the content column (see PageContent). Pass it to the
 * `bottomBar` slot of PageRoot: it stays at the bottom of the screen, over the content scrolled
 * under it, and slides away when the page leaves (see PageTransition). How its children are laid
 * out is up to the page.
 *
 * The bar applies the safe area insets itself: the slot is outside of the ones of PageRoot. The
 * top padding sets the bar apart from the content and can be overridden through `class`.
 */
const props = defineProps<PageBottomBarProps>();

const style = computed(() => ({
  '--page-bottom-bar-fade-color': props.fadeColor && anyColorToCssColor(props.fadeColor),
}));

const content = useTemplateRef('content');
const element = computed(() => content.value?.element);

// Lifts toasts above the bar.
const toastsStore = useToastsStore();
const toastsStoreKey = Symbol('page-bottom-bar');
const { height } = useElementSize(element, undefined, { box: 'border-box' });
watch(height, value => toastsStore.setBottomBarHeight(toastsStoreKey, value), { immediate: true });
onBeforeUnmount(() => toastsStore.setBottomBarHeight(toastsStoreKey, undefined));

defineExpose({ element });
</script>

<template>
  <PageContent ref="content" :class="[cn.root, fadeColor && cn.rootFade]" :style>
    <slot/>
  </PageContent>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: sticky;
    bottom: 0;
    padding:
      24px
      calc(16px + insets.$right)
      calc(16px + insets.$bottom)
      calc(16px + insets.$left);

    // Set by PageTransition on the leaving page.
    transform: var(--page-bottom-bar-leave-transform, none);
    opacity: var(--page-bottom-bar-leave-opacity, 1);
    transition: 300ms ease-out;
    transition-property: transform, opacity;

    @include motion.reduced {
      transition: none;
    }
  }

  .rootFade {
    // The content fades out over the top 20px: in the top padding, above the children.
    background: linear-gradient(
      to top,
      var(--page-bottom-bar-fade-color) calc(100% - 20px),
      transparent
    );
  }
}
</style>
