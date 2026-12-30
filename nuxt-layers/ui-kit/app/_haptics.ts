import { hapticFeedback } from '@tma.js/sdk-vue';

/**
 * Plays the haptic of a changed selection, where Telegram supports it.
 */
export function hapticSelectionChanged(): void {
  if (hapticFeedback.isSupported()) {
    hapticFeedback.selectionChanged();
  }
}
