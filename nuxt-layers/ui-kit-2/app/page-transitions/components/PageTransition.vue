<script setup lang="ts">
import { defaultWindow, useScrollLock } from '@vueuse/core';
import { useNavigationDirection } from '@workspace/navigation';

import { playTransition, type TransitionPhase } from '~ui-kit-2/_transitions';
import type { Platform } from '~ui-kit-2/types';
import { getPlatform } from '~ui-kit-2/utils/getPlatform';

import { providePageTransitionState } from '../_provider';
import { isPageTransitionSkipped } from '../_skipPageTransition';

// The page above the other one is on the right side: it enters when navigating forward and
// leaves when navigating backward. The page below is on the left side.
type PageSide = 'left' | 'right';

interface Preset {
  options: KeyframeAnimationOptions;
  /**
   * Keyframes of a page entering from each side. A leaving page plays them reversed.
   */
  keyframes: Record<PageSide, PropertyIndexedKeyframes>;
}

/**
 * Transition between pages, played when the page in the slot changes. Each page must have
 * PageRoot as its root: the page scrolls itself, so it keeps its scroll position while moving.
 *
 * Needs NavigationStateProvider above it to tell going forward from going back.
 */
defineSlots<{
  /**
   * The page. Give it a key that changes with it.
   */
  default(): unknown;
}>();

const cn = useCssModule('cn');
const navigationDirection = useNavigationDirection();
const router = useRouter();

const presets: Record<Platform, Preset> = {
  apple: {
    keyframes: {
      left: { transform: ['translateX(-100px)', 'translateX(0)'] },
      right: { transform: ['translateX(100%)', 'translateX(0)'] },
    },
    options: { duration: 300, easing: 'ease-in-out' },
  },
  common: {
    keyframes: {
      // The page below stays still, but lives as long as the one above is animated.
      left: {},
      right: { opacity: [0, 1], transform: ['translateX(10%)', 'translateX(0)'] },
    },
    options: { duration: 200, easing: 'ease-out' },
  },
};

//#region Navigation.
// Whether the history entries of the previous and the current pages were navigated to with
// `useWithoutPageTransition`.
const isEntrySkipped = () => isPageTransitionSkipped(router.options.history.state);
const skipped = { from: false, to: isEntrySkipped() };

// Navigations are numbered, so a page knows whether its own transition finished. The page shown
// first has no transition and is entered from the start.
const navigation = ref(0);
const enteredNavigation = ref(0);

onUnmounted(
  router.afterEach((to, from, failure) => {
    if (failure) {
      return;
    }
    skipped.from = skipped.to;
    skipped.to = isEntrySkipped();
    // A change of the query or the hash keeps the page, so there is no transition to wait for.
    if (to.path !== from.path) {
      navigation.value++;
    }
  }),
);

providePageTransitionState({
  enteredNavigation: readonly(enteredNavigation),
  navigation: readonly(navigation),
});
//#endregion

//#region Transition.
const isBackward = () => navigationDirection.value === 'backward';

// Going back from a page reached without the transition skips it as well.
const isEnabled = () => !(isBackward() ? skipped.from : skipped.to);

const getSide = (phase: TransitionPhase): PageSide => {
  // Going forward, the new page comes in above the current one.
  if (!isBackward()) {
    return phase === 'enter' ? 'right' : 'left';
  }
  // Going backward, the current page leaves uncovering the previous one.
  return phase === 'enter' ? 'left' : 'right';
};

// Stops the user from scrolling the document while the pages move.
const scrollLock = useScrollLock(defaultWindow);

const onBefore = (phase: TransitionPhase, el: Element) => {
  if (!isEnabled()) {
    return;
  }
  if (phase === 'enter') {
    scrollLock.value = true;
  }
  el.classList.add(cn.page!);
  el.classList.toggle(cn.pageRight!, getSide(phase) === 'right');
  el.classList.toggle(cn.pageLeave!, phase === 'leave');
};

const animate = (phase: TransitionPhase, el: Element, done: VoidFunction) => {
  if (!isEnabled()) {
    return done();
  }
  const { keyframes, options } = presets[getPlatform()];
  playTransition({ done, el, keyframes: keyframes[getSide(phase)], options, phase });
};

const removeEnterClasses = (el: Element) => {
  el.classList.remove(cn.page!, cn.pageRight!);
};

const onAfterEnter = (el: Element) => {
  scrollLock.value = false;
  removeEnterClasses(el);
  enteredNavigation.value = navigation.value;
};
//#endregion
</script>

<template>
  <Transition
    :css="false"
    @before-enter="onBefore('enter', $event)"
    @enter="(el, done) => animate('enter', el, done)"
    @after-enter="onAfterEnter"
    @enter-cancelled="removeEnterClasses"
    @before-leave="onBefore('leave', $event)"
    @leave="(el, done) => animate('leave', el, done)"
  >
    <slot/>
  </Transition>
</template>

<style lang="scss" module="cn">
@layer components {
  .page {
    position: fixed;
    top: 0;
    left: 0;
  }

  // Above the left page, but below the toasts.
  .pageRight {
    z-index: 100;
  }

  // Read by PageBottomBar inside the leaving page: it slides down and fades out instead of just
  // leaving along with the page. The components of the page are unmounted by now, only its
  // elements are left, so styles are the only way to tell the bar.
  .pageLeave {
    --page-bottom-bar-leave-transform: translateY(100%) scale(0.8);
    --page-bottom-bar-leave-opacity: 0;
  }
}
</style>
