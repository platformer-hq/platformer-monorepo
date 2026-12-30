import type {
  UsePageTransitionOptions,
  UsePageTransitionPageType,
} from '~ui-kit/composables/usePageTransition';

import cn from './android-page-transition.module.scss';

const getClasses = (page: UsePageTransitionPageType) => {
  return [cn.root, page === 'right' && cn.rootRight].filter(value => !!value) as string[];
};

export function getAndroidPageTransitionOptions(): Required<Pick<
  UsePageTransitionOptions,
  'afterEnter' | 'animate' | 'beforeAnimate' | 'enterCancelled'
>> {
  const animationOptions = { duration: 200, easing: 'ease-out' };
  // The page below stays still, but lives as long as the one above is animated.
  const leftTransition = createReversibleTransition({ animatedProperties: {}, animationOptions });
  const rightTransition = createReversibleTransition({
    animatedProperties: {
      opacity: [0, 1],
      transform: ['translateX(10%)', 'translateX(0)'],
    },
    animationOptions,
  });

  return {
    afterEnter({ el, page }) {
      el.classList.remove(...getClasses(page));
    },
    animate({ done, el, page, transition }) {
      (page === 'left' ? leftTransition : rightTransition)[
        transition === 'enter' ? 'onEnter' : 'onLeave'
      ](el, done);
    },
    beforeAnimate({ el, page }) {
      el.classList.add(...getClasses(page));
    },
    enterCancelled({ el }) {
      // The classes of the right page include the ones of the left page.
      el.classList.remove(...getClasses('right'));
    },
  };
}
