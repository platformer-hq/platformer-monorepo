import { cloudStorage } from '@tma.js/sdk-vue';
import { Result } from '@workspace/result';
import * as v from 'valibot';

import type { KnownLocale } from '~i18n/types';

const KEY_NAME = 'locale';

export async function csSaveLocale(locale: KnownLocale): Promise<Result<void, unknown>> {
  try {
    return Result.ok(await cloudStorage.setItem(KEY_NAME, locale));
  } catch (e) {
    return Result.err(e);
  }
}

export async function csGetLocale(): Promise<Result<KnownLocale | undefined, unknown>> {
  try {
    const value = await cloudStorage.getItem(KEY_NAME);
    return Result.ok(v.is(v.union([v.literal('ru'), v.literal('en')]), value) ? value : undefined);
  } catch (e) {
    return Result.err(e);
  }
}
