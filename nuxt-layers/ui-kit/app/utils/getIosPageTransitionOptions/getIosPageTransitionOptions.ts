import type {
  UsePageTransitionOptions,
  UsePageTransitionPageType,
} from '~ui-kit/composables/usePageTransition';

import cn from './ios-page-transition.module.scss';

const getClasses = (page: UsePageTransitionPageType) => {
  return [cn.root, page === 'right' && cn.rootRight].filter(value => !!value) as string[];
};

export function getIosPageTransitionOptions(): Required<Pick<
  UsePageTransitionOptions,
  'afterEnter' | 'animate' | 'beforeAnimate' | 'enterCancelled'
>> {
  const animationOptions = { duration: 300, easing: 'ease-out' };
  const leftTransition = createReversibleTransition({
    animatedProperties: { transform: ['translateX(-100px)', 'translateX(0)'] },
    animationOptions,
  });
  const rightTransition = createReversibleTransition({
    animatedProperties: { transform: ['translateX(100%)', 'translateX(0)'] },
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
