import {
  hapticFeedback,
  type NotificationHapticFeedbackType,
  type ImpactHapticFeedbackStyle,
} from '@tma.js/sdk-vue';

export function hapticImpactOccurred(style: ImpactHapticFeedbackStyle) {
  if (hapticFeedback.isSupported()) {
    hapticFeedback.impactOccurred(style);
  }
}

export function hapticNotificationOccurred(type: NotificationHapticFeedbackType) {
  if (hapticFeedback.isSupported()) {
    hapticFeedback.notificationOccurred(type);
  }
}

export function hapticSelectionChanged() {
  if (hapticFeedback.isSupported()) {
    hapticFeedback.selectionChanged();
  }
}
