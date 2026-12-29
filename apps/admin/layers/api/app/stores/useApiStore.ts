import { useSessionStorage } from '@vueuse/core';
import { GraphQLClient } from 'graphql-request';
import * as v from 'valibot';

export const useApiStore = defineStore('api', () => {
  const baseUrl = new URL(
    import.meta.env.DEV ? '/api/gql' : 'https://mini-apps.store/api/gql',
    import.meta.client
      ? window.location.origin
      : 'a://a',
  ).toString();
  const token = useSessionStorage<{ token: string; expiresAt: Date } | null>('@platformer/auth-token', null, {
    serializer: {
      read(value) {
        return v.parse(
          v.pipe(
            v.string(),
            v.parseJson(),
            v.looseObject({
              expiresAt: v.pipe(v.string(), v.transform(v => new Date(v)), v.date()),
              token: v.string(),
            }),
          ),
          value,
        );
      },
      write(value) {
        return value
          ? JSON.stringify({
            expiresAt: value.expiresAt.toISOString(),
            token: value.token,
          })
          : '';
      },
    },
  });

  return {
    client: computed(() => {
      return new GraphQLClient(baseUrl, {
        headers: token.value
          ? { Authorization: `jwt ${token.value.token}` }
          : {},
        requestMiddleware(request) {
          if (request.operationName) {
            const url = new URL(request.url);
            url.searchParams.set('operation', request.operationName);
            request.url = url.toString();
          }
          return request;
        },
      });
    }),
    setToken(value: { token: string; expiresAt: Date }) {
      token.value = value;
    },
    token,
  };
});
