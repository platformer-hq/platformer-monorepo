import { Result } from '@workspace/result';
import * as v from 'valibot';

import type { MethodName, MethodParams, MethodsMap } from '../types';

type AnyEvent = {
  [TEventName in keyof MethodsMap]: {
    event: TEventName;
    requestId: string;
    params: MethodParams<TEventName>;
  }
}[keyof MethodsMap];

const eventSchema = v.variant('event', [
  v.looseObject({
    event: v.literal('platformer:callAppFunction'),
    params: v.strictObject({
      name: v.string(),
      params: v.unknown(),
    }),
    requestId: v.string(),
  }),
]) satisfies v.BaseSchema<unknown, AnyEvent, v.BaseIssue<unknown>>;

/**
 * Parses incoming data as a Platformer event.
 * @param data - data to parse.
 * @returns Result with the parsed event data or the error.
 */
export function parsePlatformerEvent(data: unknown): Result<AnyEvent | undefined, (
  | { kind: 'unknown-method'; name: string; requestId: string }
  | { kind: 'params-malformed'; error: v.ValiError<typeof eventSchema>; requestId: string }
  | { kind: 'request-id-missing' }
)> {
  const dataObjParseResult = v.safeParse(
    v.pipe(
      v.union([
        v.pipe(v.string(), v.parseJson()),
        v.looseObject({}),
      ]),
      v.looseObject({
        event: v.pipe(v.string(), v.startsWith('platformer:')),
      }),
    ),
    data,
  );
  if (!dataObjParseResult.success) {
    return Result.ok(undefined);
  }
  const dataObj = dataObjParseResult.output;
  const knownEventParseResult = v.safeParse(eventSchema, dataObj);
  if (knownEventParseResult.success) {
    return Result.ok(knownEventParseResult.output);
  }
  if (!v.is(v.looseObject({ requestId: v.string() }), dataObj)) {
    return Result.err({ kind: 'request-id-missing' });
  }
  const knownEvents: Record<MethodName, 1> = {
    'platformer:callAppFunction': 1,
  };
  if (!(dataObj.event in knownEvents)) {
    return Result.err({
      kind: 'unknown-method',
      name: dataObj.event,
      requestId: dataObj.requestId,
    });
  }
  return Result.err({
    error: new v.ValiError(knownEventParseResult.issues),
    kind: 'params-malformed',
    requestId: dataObj.requestId,
  });
}
