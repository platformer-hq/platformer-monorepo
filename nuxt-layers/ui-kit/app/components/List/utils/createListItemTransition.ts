/**
 * Creates a transition of a list item that expands when it's added and collapses when it's
 * removed.
 */
export function createListItemTransition() {
  return createReversibleTransition({
    animatedProperties({ el, transition }) {
      return reverseTransitionKeyframesIfLeave({
        marginBottom: [`-${el.clientHeight}px`, '0px'],
        opacity: [0, 1],
      }, transition);
    },
    animationOptions: { duration: 300, easing: 'ease-out' },
  });
}
