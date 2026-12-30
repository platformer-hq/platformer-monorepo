import { playTransition, type TransitionPhase } from '~ui-kit/_transitions';

/**
 * Plays the transition of a list item: a negative margin pulls the items below over it, so they
 * slide while the item itself keeps its size.
 */
export function animateListItem(phase: TransitionPhase, el: Element, done: VoidFunction): void {
  playTransition({
    done,
    el,
    keyframes: {
      marginBottom: [`-${el.clientHeight}px`, '0px'],
      opacity: [0, 1],
    },
    options: { duration: 300, easing: 'ease-out' },
    phase,
  });
}
