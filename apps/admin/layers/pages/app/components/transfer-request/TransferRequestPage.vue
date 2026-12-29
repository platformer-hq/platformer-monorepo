<script setup lang="ts">
import { Result } from '@workspace/result';
import * as v from 'valibot';

import { RespondAppTransferRequestDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      app: 'Application',
      button: {
        accept: 'Accept',
        decline: 'Decline',
      },
      footer: 'After accepting the application transfer request, you will become its owner',
      sender: 'Sender',
      title: 'Request information',
    },
    ru: {
      app: 'Приложение',
      button: {
        accept: 'Принять',
        decline: 'Отклонить',
      },
      footer: 'После принятия запроса на передачу приложения, Вы станете его владельцем',
      sender: 'Отправитель',
      title: 'Информация о запросе',
    },
  },
});
const { query } = useParsedQuery({
  app: v.pipe(v.string(), v.parseJson(), v.looseObject({
    id: v.number(),
    title: v.string(),
  })),
  requestId: v.pipe(v.string(), v.transform(Number)),
  sender: v.pipe(v.string(), v.parseJson(), v.looseObject({ id: v.number(), name: v.string() })),
});
const isPageEntered = useIsCurrentPageEntered();

//#region Requests.
const router = useRouter();
const { setData: setTransferRequestsPageQueryData } = useTransferRequestsPageQueryMeta();
const { invalidate: invalidateAppsPageQuery } = useAppsPageQueryMeta();
const { isLoading: isResponding, mutate: respondRequest } = useResultMutation({
  key: [RespondAppTransferRequestDocument],
  async mutation(options: { accept: boolean; requestId: number }, { apiGqlRequest }) {
    const result = await apiGqlRequest(RespondAppTransferRequestDocument, {
      accept: options.accept,
      requestId: options.requestId,
    });
    return result.ok ? Result.ok(result.data.respondAppTransferRequest) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
  },
  onSettled() {
    accept.value = undefined;
  },
  onSuccess(_, { accept, requestId }) {
    hapticNotificationOccurred('success');
    setTransferRequestsPageQueryData(data => data.filter(item => item.id !== requestId));
    if (accept) {
      invalidateAppsPageQuery();
    }
    router.back();
  },
});
//#endregion

const accept = ref<boolean>();

const respond = (value: boolean) => {
  accept.value = value;
  respondRequest({ accept: value, requestId: query.value.requestId });
};

preloadTransferRequestsPage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('title') }}
            </AutoSectionHeader>
          </template>

          <AutoList>
            <AutoListItem large>
              <template #bodyLeft>
                <AutoListItemBodyLeft reversed>
                  <template #label>
                    <AutoListItemBodyLeftLabel>
                      {{ query.app.title }}
                      <ColorBox as="span" text="subtitle-text">
                        #{{ query.app.id }}
                      </ColorBox>
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template #subtitle>
                    <AutoListItemBodyLeftSubtitle>
                      {{ t('app') }}
                    </AutoListItemBodyLeftSubtitle>
                  </template>
                </AutoListItemBodyLeft>
              </template>
            </AutoListItem>

            <AutoListItem large>
              <template #bodyLeft>
                <AutoListItemBodyLeft reversed>
                  <template #label>
                    <AutoListItemBodyLeftLabel>
                      {{ query.sender.name }}
                      <ColorBox as="span" text="subtitle-text">
                        #{{ query.sender.id }}
                      </ColorBox>
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template #subtitle>
                    <AutoListItemBodyLeftSubtitle>
                      {{ t('sender') }}
                    </AutoListItemBodyLeftSubtitle>
                  </template>
                </AutoListItemBodyLeft>
              </template>
            </AutoListItem>
          </AutoList>

          <template #footer>
            <AutoSectionFooter>
              {{ t('footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>
      </PagePaddings>
    </PageContent>
    <template #footer>
      <BottomBarTransition>
        <BottomBar v-if="isPageEntered">
          <PageContent>
            <BottomBarInner variant="2-columns">
              <AutoButton
                :palette="isResponding ? 'disabled' : 'tinted'"
                :disabled="isResponding"
                :active="!isResponding"
                glass
                @click="respond(false)"
              >
                <AutoTypography variant="body" weight="medium">
                  {{ t('button.decline') }}
                </AutoTypography>
                <ButtonLoadingIndicator :show="accept === false"/>
              </AutoButton>
              <AutoButton
                :palette="isResponding ? 'disabled' : 'filled'"
                :disabled="isResponding"
                :active="!isResponding"
                glass
                @click="respond(true)"
              >
                <AutoTypography variant="body" weight="medium">
                  {{ t('button.accept') }}
                </AutoTypography>
                <ButtonLoadingIndicator :show="accept === true"/>
              </AutoButton>
            </BottomBarInner>
          </PageContent>
        </BottomBar>
      </BottomBarTransition>
    </template>
  </PageRoot>
</template>
