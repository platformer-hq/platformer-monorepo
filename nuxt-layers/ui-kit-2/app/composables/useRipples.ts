import {
  unrefElement,
  usePreferredReducedMotion,
  type MaybeComputedElementRef,
} from '@vueuse/core';

const RIPPLE_OPACITY = 0.1;

export interface UseRipplesOptions {
  /**
   * @default true
   */
  enabled?: MaybeRefOrGetter<boolean>;
  /**
   * Element to draw ripples in. It must be positioned and clip its overflow, and ripples
   * take its text color.
   */
  container: MaybeComputedElementRef;
  /**
   * Element whose presses start ripples.
   */
  target: MaybeComputedElementRef;
}

/**
 * Shows a Material-like ripple on each press of the target: it expands from the press
 * point until it covers the container, stays while the target is pressed (see
 * `usePressed`) and fades out on release.
 */
export function useRipples(options: UseRipplesOptions): void {
  const reducedMotion = usePreferredReducedMotion();
  // Fades out the ripple of the ongoing press.
  let release: (() => void) | undefined;

  const releaseRipple = () => {
    release?.();
    release = undefined;
  };

  const pressed = usePressed(options.target, event => {
    const container = unrefElement(options.container);
    if (!container || !(toValue(options.enabled) ?? true) || reducedMotion.value === 'reduce') {
      return;
    }
    releaseRipple();
    release = showRipple(container, event.clientX, event.clientY);
  });

  watch(pressed, isPressed => {
    if (!isPressed) {
      releaseRipple();
    }
  });
}

/**
 * Adds a ripple to the container and returns a function fading it out.
 */
function showRipple(container: HTMLElement | SVGElement, x: number, y: number): () => void {
  const rect = container.getBoundingClientRect();
  const left = x - rect.left;
  const top = y - rect.top;
  // Distance to the farthest corner, so the ripple covers the whole container.
  const radius = Math.hypot(
    Math.max(left, rect.width - left),
    Math.max(top, rect.height - top),
  );

  const ripple = document.createElement('span');
  Object.assign(ripple.style, {
    background: 'currentcolor',
    borderRadius: '50%',
    height: `${radius * 2}px`,
    left: `${left - radius}px`,
    opacity: '0',
    pointerEvents: 'none',
    position: 'absolute',
    top: `${top - radius}px`,
    width: `${radius * 2}px`,
  });
  container.append(ripple);

  const appearance = ripple.animate(
    { opacity: [0, RIPPLE_OPACITY, RIPPLE_OPACITY], transform: ['scale(0)', 'scale(1)'] },
    { duration: 300, easing: 'ease', fill: 'forwards' },
  );

  const fadeOut = async () => {
    try {
      // Let the ripple expand fully even after a short tap.
      await appearance.finished;
      await ripple.animate({ opacity: [RIPPLE_OPACITY, 0] }, { duration: 200, fill: 'forwards' }).finished;
    } catch {
      // The animation was canceled: nothing to wait for.
    } finally {
      ripple.remove();
    }
  };

  return () => {
    void fadeOut();
  };
}
