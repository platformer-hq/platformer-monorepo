import { parse as parseInitData } from '@tma.js/init-data';
import {
  retrieveAndroidDeviceData,
  retrieveLaunchParams,
  retrieveRawInitData,
} from '@tma.js/sdk-vue';
import { useSessionStorage } from '@vueuse/core';
import * as v from 'valibot';

export const useTmaStore = defineStore('tma', () => {
  const launchParams = retrieveLaunchParams();
  const initDataRaw = retrieveRawInitData() || '';
  const user = useSessionStorage(
    'tma-user',
    () => {
      const user = initDataRaw ? parseInitData(initDataRaw).user : undefined;
      return user
        ? {
          allowsWriteToPm: user.allows_write_to_pm,
          firstName: user.first_name,
          id: user.id,
          isPremium: user.is_premium,
          languageCode: user.language_code,
          lastName: user.last_name,
          photoUrl: user.photo_url,
          username: user.username,
        }
        : undefined;
    },
    {
      serializer: {
        read(value) {
          return v.parse(
            v.pipe(
              v.string(),
              v.parseJson(),
              v.looseObject({
                allowsWriteToPm: v.optional(v.boolean()),
                firstName: v.string(),
                id: v.number(),
                isPremium: v.optional(v.boolean()),
                languageCode: v.optional(v.string()),
                lastName: v.optional(v.string()),
                photoUrl: v.optional(v.string()),
                username: v.optional(v.string()),
              }),
            ),
            value,
          );
        },
        write: JSON.stringify,
      },
    },
  );
  const platform = computed(() => {
    const { tgWebAppPlatform } = launchParams;
    // const tgWebAppPlatform = 'ios';
    const mappedPlatform = ['ios', 'macos'].includes(tgWebAppPlatform) ? 'ios' : 'android';
    return {
      isMappedAndroid: mappedPlatform === 'android',
      isMappedIos: mappedPlatform === 'ios',
      mapped: mappedPlatform,
      raw: tgWebAppPlatform,
    };
  });

  return {
    androidDeviceData: retrieveAndroidDeviceData(),
    initDataRaw,
    launchParams,
    platform,
    startParam: launchParams.tgWebAppStartParam || '',
    user,
  };
});
