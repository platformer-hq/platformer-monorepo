type ReceiveEventFn = (eventType: string, eventData?: unknown) => void;

interface EventReceiver {
  receiveEvent?: ReceiveEventFn;
}

type TelegramWindow = Window & {
  Telegram?: { WebView?: EventReceiver };
  TelegramGameProxy?: EventReceiver;
  TelegramGameProxy_receiveEvent?: ReceiveEventFn;
};

/**
 * Listens to events of native Telegram clients. Unlike Telegram Web, which posts window messages,
 * they call one of the global functions defined here.
 *
 * The SDK listens to the same functions and calls the ones defined by other code after its own
 * handler, so both receive events regardless of the initialization order. The SDK's `onAnyEvent`
 * is not used, because it skips events unknown to the SDK.
 * @param listener - function receiving events in their original form.
 * @returns Function removing the listener.
 */
export function onNativeEvent(listener: ReceiveEventFn): VoidFunction {
  const wnd = window as TelegramWindow;
  const setReceiver = (receiver: ReceiveEventFn | undefined) => {
    ((wnd.Telegram ||= {}).WebView ||= {}).receiveEvent = receiver;
    (wnd.TelegramGameProxy ||= {}).receiveEvent = receiver;
    wnd.TelegramGameProxy_receiveEvent = receiver;
  };
  setReceiver(listener);
  return () => setReceiver(undefined);
}
