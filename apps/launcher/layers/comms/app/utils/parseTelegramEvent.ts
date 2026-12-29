import { Result } from '@workspace/result';
import * as v from 'valibot';
import { ValiError } from 'valibot';

/**
 * Parses incoming postMessage data as Telegram Mini Apps event.
 * @param data - data to parse.
 * @returns Result with the parsed event or the validation error.
 */
export function parseTelegramEvent(data: unknown) {
  const result = v.safeParse(
    v.pipe(
      v.union([
        v.pipe(v.string(), v.parseJson()),
        v.looseObject({}),
      ]),
      v.looseObject({
        eventData: v.optional(v.unknown()),
        eventType: v.string(),
      }),
    ),
    data,
  );
  return result.success
    ? Result.ok(result.output)
    : Result.err(new ValiError(result.issues));
}
