import {
  unrefElement,
  usePreferredReducedMotion,
  type MaybeComputedElementRef,
} from '@vueuse/core';

import type { Platform } from '~ui-kit-2/types';
import { getPlatform } from '~ui-kit-2/utils/getPlatform';

export interface UseToggleAnimationOptions {
  /**
   * Keyframes of turning on. Turning off plays them backwards.
   */
  keyframes: Keyframe[] | PropertyIndexedKeyframes;
  /**
   * In milliseconds.
   */
  duration: number;
  /**
   * The only platform to play the animation on.
   */
  platform: Platform;
}

/**
 * Animates the element of a control when it's turned on and off. Styles hold the element in both
 * states, and the animation only plays between them, so there is nothing to keep applied after.
 *
 * Toggling in the middle of the animation turns it back from where it is, without a jump. With
 * reduced motion the state changes at once.
 */
export function useToggleAnimation(
  target: MaybeComputedElementRef,
  checked: MaybeRefOrGetter<boolean>,
  { duration, keyframes, platform }: UseToggleAnimationOptions,
): void {
  const reducedMotion = usePreferredReducedMotion();
  let animation: Animation | undefined;

  watch(() => toValue(checked), isChecked => {
    if (reducedMotion.value === 'reduce' || getPlatform() !== platform) {
      return animation?.cancel();
    }
    animation ??= unrefElement(target)?.animate(keyframes, { duration, easing: 'linear' });
    if (animation) {
      // `play()` continues a running animation in the new direction, and starts a finished one
      // from the end matching the direction.
      animation.playbackRate = isChecked ? 1 : -1;
      animation.play();
    }
  });
}
