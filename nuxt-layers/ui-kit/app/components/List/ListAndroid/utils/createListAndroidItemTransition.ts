export function createListAndroidItemTransition() {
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
