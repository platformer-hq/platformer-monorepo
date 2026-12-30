<script setup lang="ts">
/**
 * Swaps a button's icon: the old one shrinks away, then the new one pops in. Wrap the
 * icons in `v-if` / `v-else` or give them different keys.
 */

const props = defineProps<{
  /**
   * Set when the icon appears in place of nothing or vanishes into nothing: it also rolls out
   * from behind the content's edge and back, so the content beside it slides rather than jumps.
   */
  collapse?: boolean;
}>();

// The keyframes offset the icon by its own width and the gap after it, which CSS can't refer
// to. The gap is the parent's: whatever lays the icon out, its gap vanishes along with it.
function setOffset(el: Element) {
  if (props.collapse && (el instanceof HTMLElement || el instanceof SVGElement)) {
    const { width } = getComputedStyle(el);
    const gap = el.parentElement ? getComputedStyle(el.parentElement).columnGap : 'normal';
    el.style.setProperty(
      '--button-icon-transition-offset',
      gap === 'normal' ? width : `calc(${width} + ${gap})`,
    );
  }
}
</script>

<template>
  <Transition
    :enter-active-class="collapse ? cn.collapseEnterActive : cn.enterActive"
    :leave-active-class="collapse ? cn.collapseLeaveActive : cn.leaveActive"
    mode="out-in"
    @enter="setOffset"
    @before-leave="setOffset"
  >
    <slot/>
  </Transition>
</template>

<style lang="scss" module="cn">
@keyframes enter {
  0% {
    scale: 0;
  }

  50% {
    scale: 1.1;
  }

  100% {
    scale: 1;
  }
}

// Spelled out instead of reusing the enter keyframes with `reverse`: reversing also flips
// the easing, so `ease-out` would play as `ease-in`.
@keyframes leave {
  0% {
    scale: 1;
  }

  50% {
    scale: 1.1;
  }

  100% {
    scale: 0;
  }
}

// Hides the icon behind the content's start edge, the button's gap included.
$collapsed-margin: calc(-1 * var(--button-icon-transition-offset));

// A negative margin rather than a shrinking width: the icon keeps its size and isn't squeezed.
// Sliding from the start edge, it never overlaps the content.
@keyframes collapseEnter {
  from {
    margin-inline-start: $collapsed-margin;
  }
}

@keyframes collapseLeave {
  to {
    margin-inline-start: $collapsed-margin;
  }
}

@layer components {
  .enterActive {
    animation: enter 200ms ease-out;
  }

  .leaveActive {
    animation: leave 200ms ease-out;
  }

  .collapseEnterActive {
    animation:
      enter 200ms ease-out,
      collapseEnter 200ms ease-out;
  }

  .collapseLeaveActive {
    animation:
      leave 200ms ease-out,
      collapseLeave 200ms ease-out;
  }

  .enterActive,
  .leaveActive,
  .collapseEnterActive,
  .collapseLeaveActive {
    // Without an animation Vue swaps the icons at once.
    @include motion.reduced {
      animation: none;
    }
  }
}
</style>
