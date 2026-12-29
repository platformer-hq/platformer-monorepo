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
  'afterEnter' | 'animate' | 'beforeAnimate'
>> {
  const duration = 200;
  const tr = createReversibleTransition({
    animatedProperties: {
      opacity: [0, 1],
      transform: ['translateX(10%)', 'translateX(0)'],
    },
    animationOptions: { duration, easing: 'ease-out' },
  });

  return {
    afterEnter({ el, page }) {
      el.classList.remove(...getClasses(page));
    },
    animate({ done, el, page, transition }) {
      if (page === 'left') {
        return setTimeout(done, duration - 5);
      }
      tr[transition === 'enter' ? 'onEnter' : 'onLeave'](el, done);
    },
    beforeAnimate({ el, page }) {
      el.classList.add(...getClasses(page));
    },
  };
}
