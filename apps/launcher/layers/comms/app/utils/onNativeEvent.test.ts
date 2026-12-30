import { emitEvent, offAll, onEvent } from '@tma.js/sdk-vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { onNativeEvent } from './onNativeEvent';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const wnd = window as any;
const insets = { bottom: 1, left: 2, right: 3, top: 4 };

afterEach(() => {
  offAll();
  delete wnd.Telegram;
  delete wnd.TelegramGameProxy;
  delete wnd.TelegramGameProxy_receiveEvent;
});

describe.each([
  ['Telegram.WebView.receiveEvent', (...args: unknown[]) => wnd.Telegram.WebView.receiveEvent(...args)],
  ['TelegramGameProxy.receiveEvent', (...args: unknown[]) => wnd.TelegramGameProxy.receiveEvent(...args)],
  ['TelegramGameProxy_receiveEvent', (...args: unknown[]) => wnd.TelegramGameProxy_receiveEvent(...args)],
])('%s', (_, receiveEvent) => {
  it.each([
    ['before', true],
    ['after', false],
  ])('should pass the event once to both the listener and the SDK if added %s the SDK', (_, isFirst) => {
    const listener = vi.fn();
    const sdkListener = vi.fn();
    if (isFirst) {
      onNativeEvent(listener);
    }
    onEvent('safe_area_changed', sdkListener);
    if (!isFirst) {
      onNativeEvent(listener);
    }

    receiveEvent('safe_area_changed', insets);

    expect(listener.mock.calls).toStrictEqual([['safe_area_changed', insets]]);
    expect(sdkListener).toHaveBeenCalledExactlyOnceWith(insets);
  });

  it('should pass events unknown to the SDK', () => {
    const listener = vi.fn();
    onEvent('safe_area_changed', vi.fn());
    onNativeEvent(listener);

    receiveEvent('some_future_event', { a: 1 });

    expect(listener.mock.calls).toStrictEqual([['some_future_event', { a: 1 }]]);
  });
});

it('should receive events emitted by the SDK', () => {
  const listener = vi.fn();
  onEvent('safe_area_changed', vi.fn());
  onNativeEvent(listener);

  emitEvent('safe_area_changed', insets);

  expect(listener.mock.calls).toStrictEqual([['safe_area_changed', insets]]);
});

it('should stop receiving events when the listener is removed', () => {
  const listener = vi.fn();
  const sdkListener = vi.fn();
  onEvent('safe_area_changed', sdkListener);
  onNativeEvent(listener)();

  wnd.Telegram.WebView.receiveEvent('safe_area_changed', insets);

  expect(listener).not.toHaveBeenCalled();
  expect(sdkListener).toHaveBeenCalledOnce();
});
