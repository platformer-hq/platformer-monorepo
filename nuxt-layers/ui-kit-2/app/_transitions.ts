import { defaultWindow } from '@vueuse/core';

export type TransitionPhase = 'enter' | 'leave';

// The latest animation of each element, so the one of the opposite phase can replace it.
const animations = new WeakMap<Element, Animation>();

/**
 * Plays the animation of a `<Transition>` hook. The keyframes are the ones of entering, a leaving
 * element plays them reversed.
 *
 * An element leaving in the middle of its enter animation starts the leave one right away. With
 * reduced motion the element gets to its final state at once.
 */
export function playTransition(
  { done, el, keyframes, options, phase }: {
    done: VoidFunction;
    el: Element;
    keyframes: PropertyIndexedKeyframes;
    options: KeyframeAnimationOptions;
    phase: TransitionPhase;
  },
): void {
  animations.get(el)?.cancel();
  if (defaultWindow?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return done();
  }
  const animation = el.animate(
    phase === 'enter' ? keyframes : reverseKeyframes(keyframes),
    options,
  );
  // `finish` isn't fired for a canceled animation, unlike `finished`, which rejects.
  animation.onfinish = () => done();
  animations.set(el, animation);
}

function reverseKeyframes(keyframes: PropertyIndexedKeyframes): PropertyIndexedKeyframes {
  return Object.fromEntries(Object.entries(keyframes).map(([property, values]) => [
    property,
    Array.isArray(values) ? values.slice().reverse() : values,
  ]));
}
