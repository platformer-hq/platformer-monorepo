import { defaultWindow } from '@vueuse/core';

type TransitionPhase = 'leave' | 'enter';

// The latest animation of each element, so the one of the opposite phase can replace it.
const animations = new WeakMap<Element, Animation>();

/**
 * Reverses keyframes if transition is "leave".
 * @param keyframes
 * @param transition
 * @returns
 */
export function reverseTransitionKeyframesIfLeave(
  keyframes: PropertyIndexedKeyframes,
  transition: TransitionPhase,
) {
  if (transition === 'enter') {
    return keyframes;
  }
  const properties = { ...keyframes };
  for (const key in properties) {
    if (Array.isArray(properties[key])) {
      properties[key] = properties[key].slice().reverse();
    }
  }
  return properties;
}

/**
 * Creates a transition that reverses keyframes if transitions phase is "leave". The keyframes
 * are used as-is when the phase is "enter".
 *
 * An element leaving in the middle of its enter animation starts the leave one right away. With
 * reduced motion the element gets to its final state at once.
 */
export function createReversibleTransition({ animatedProperties, animationOptions }: {
  animatedProperties:
    | PropertyIndexedKeyframes
    | ((context: { transition: TransitionPhase; el: Element }) => PropertyIndexedKeyframes);
  animationOptions?:
    | KeyframeAnimationOptions
    | ((context: { transition: TransitionPhase }) => KeyframeAnimationOptions);
}) {
  const createTransition = (phase: TransitionPhase) => {
    return (el: Element, done: VoidFunction) => {
      // Keyframes may depend on the element's current size, so they're computed before the
      // running animation is canceled.
      const keyframes = typeof animatedProperties === 'function'
        ? animatedProperties({ el, transition: phase })
        : reverseTransitionKeyframesIfLeave(animatedProperties, phase);
      const options = typeof animationOptions === 'function'
        ? animationOptions({ transition: phase })
        : animationOptions;

      animations.get(el)?.cancel();
      // A zero duration rather than no animation: `fill` may keep the final keyframe applied.
      const animation = el.animate(
        keyframes,
        prefersReducedMotion() ? { ...options, delay: 0, duration: 0 } : options,
      );
      // `finish` isn't fired for a canceled animation, unlike `finished`, which rejects.
      animation.onfinish = () => done();
      animations.set(el, animation);
    };
  };
  return {
    onEnter: createTransition('enter'),
    onLeave: createTransition('leave'),
  };
}

function prefersReducedMotion(): boolean {
  return !!defaultWindow?.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
