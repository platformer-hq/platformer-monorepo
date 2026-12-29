import { it, expect } from 'vitest';

import { parseTelegramEvent } from './parseTelegramEvent';

it('should return error if value doesn\'t match schema', () => {
  expect(parseTelegramEvent({})).toMatchObject({
    error: expect.anything(),
    ok: false,
  });
  expect(parseTelegramEvent({ eventData: {} })).toMatchObject({
    error: expect.anything(),
    ok: false,
  });
  expect(parseTelegramEvent({ eventType: 1 })).toMatchObject({
    error: expect.anything(),
    ok: false,
  });
});

it('should return object if value matches schema', () => {
  expect(parseTelegramEvent({ eventData: { b: 2 }, eventType: 'web_app_request_theme' })).toMatchObject({
    data: {
      eventData: { b: 2 },
      eventType: 'web_app_request_theme',
    },
    ok: true,
  });
  expect(parseTelegramEvent('{"eventType":"web_app_request_viewport","eventData":{"a":1}}')).toMatchObject({
    data: {
      eventData: { a: 1 },
      eventType: 'web_app_request_viewport',
    },
    ok: true,
  });
});
