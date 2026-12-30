import {
  defaultWindow,
  unrefElement,
  useEventListener,
  type MaybeComputedElementRef,
} from '@vueuse/core';

// Elements reacting to presses on their own, so a press on one inside the target isn't a press
// on the target.
const CONTROL_SELECTOR = 'a, button, input, select, textarea, label';

/**
 * Tracks whether the target is pressed with the primary pointer.
 *
 * Use it instead of `:active` for press feedback: iOS Safari applies `:active` with a delay,
 * to tell a tap from the start of a scroll, while `pointerdown` fires as soon as the touch
 * starts. The press ends once anything scrolls. A press starting on a control inside the
 * target, such as a nested button, doesn't count: the control shows its own feedback.
 *
 * @param onPress - called when a press starts, with the event that started it.
 */
export function usePressed(
  target: MaybeComputedElementRef,
  onPress?: (event: PointerEvent) => void,
): Readonly<Ref<boolean>> {
  const pressed = ref(false);
  const element = () => unrefElement(target);

  useEventListener(element, 'pointerdown', (event: PointerEvent) => {
    if (event.isPrimary && event.button === 0 && !isOnNestedControl(event)) {
      pressed.value = true;
      onPress?.(event);
    }
  }, { passive: true });

  const release = () => {
    pressed.value = false;
  };

  // A touch that starts a scroll usually ends with `pointercancel`, but not every scroll
  // does: a wheel, a scroll of another container or a programmatic one.
  useEventListener(element, ['pointerup', 'pointercancel', 'pointerleave'], release, {
    passive: true,
  });

  // `scroll` doesn't bubble, but a capturing listener on the window gets it from any
  // scroll container. Listens only while pressed.
  useEventListener(() => (pressed.value ? defaultWindow : undefined), 'scroll', release, {
    capture: true,
    passive: true,
  });

  return readonly(pressed);
}

/**
 * Checks whether the event started on a control inside the element it's listened on.
 */
function isOnNestedControl(event: Event): boolean {
  const control = event.target instanceof Element
    ? event.target.closest(CONTROL_SELECTOR)
    : null;
  const { currentTarget } = event;
  return !!control
    && control !== currentTarget
    && currentTarget instanceof Node
    && currentTarget.contains(control);
}
