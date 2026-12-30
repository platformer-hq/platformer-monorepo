<script setup lang="ts">
import { IconCheckmarkFill28, IconExclamationMarkTriangleFill28 } from '@workspace/icons';
import type { Component } from 'vue';

import type { ToastType } from '~ui-kit/stores/useToastsStore';

// Shows the toast of `useToastsStore()` over the pages, above the bottom bar if there is one.
// Rendered once, in the app root. The root stays while there's no toast: a live region announces
// only the content added to it.
defineSlots<{
  /**
   * The text, in the typography of the application's platform.
   */
  default(props: { text: string }): unknown;
}>();

const TOAST_ICONS: Record<ToastType, Component> = {
  error: IconExclamationMarkTriangleFill28,
  success: IconCheckmarkFill28,
};

const toastsStore = useToastsStore();
</script>

<template>
  <div
    :class="cn.root"
    role="status"
    :style="{ '--bottom-bar-height': `${toastsStore.bottomBarHeight}px` }"
  >
    <Transition
      :enter-active-class="cn.toastActive"
      :leave-active-class="cn.toastActive"
      :enter-from-class="cn.toastHidden"
      :leave-to-class="cn.toastHidden"
      mode="out-in"
    >
      <VToast v-if="toastsStore.current" :key="toastsStore.current.id" :class="cn.toast">
        <template #icon>
          <component :is="TOAST_ICONS[toastsStore.current.type]" class="block"/>
        </template>
        <slot :text="toastsStore.current.text"/>
      </VToast>
    </Transition>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: fixed;
    right: calc(16px + insets.$right);

    // A bottom bar already includes the bottom inset.
    bottom: max(calc(16px + insets.$bottom), calc(var(--bottom-bar-height) + 4px));
    left: calc(16px + insets.$left);

    // Above a page in transition, which has 100.
    z-index: 200;
    display: flex;
    justify-content: center;

    // The toast isn't interactive: presses go to what's under it.
    pointer-events: none;
    transition: bottom 200ms ease-out;

    @include motion.reduced {
      transition: none;
    }
  }

  .toast {
    width: 100%;
    max-width: 500px;
  }

  .toastActive {
    transition: opacity 200ms ease-out, translate 200ms ease-out;

    @include motion.reduced {
      transition: opacity 200ms ease-out;
    }
  }

  .toastHidden {
    opacity: 0;
    translate: 0 16px;

    @include motion.reduced {
      translate: none;
    }
  }
}
</style>
