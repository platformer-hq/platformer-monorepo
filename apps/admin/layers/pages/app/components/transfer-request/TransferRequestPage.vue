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
const emitQueryEvent = useEmitQueryEvent();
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
    emitQueryEvent('transferRequestResponded', { accepted: accept, requestId });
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
        <VSection list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title') }}
            </SectionHeader>
          </template>

          <VList>
            <ListItem>
              <ListItemStatic large>
                <template #bodyLeft>
                  <ListItemBodyLeft reversed>
                    <template #label>
                      <ListItemBodyLeftLabel>
                        {{ query.app.title }}
                        <ColorBox as="span" text="subtitle-text">
                          #{{ query.app.id }}
                        </ColorBox>
                      </ListItemBodyLeftLabel>
                    </template>
                    <template #subtitle>
                      <ListItemBodyLeftSubtitle>
                        {{ t('app') }}
                      </ListItemBodyLeftSubtitle>
                    </template>
                  </ListItemBodyLeft>
                </template>
              </ListItemStatic>
            </ListItem>

            <ListItem>
              <ListItemStatic large>
                <template #bodyLeft>
                  <ListItemBodyLeft reversed>
                    <template #label>
                      <ListItemBodyLeftLabel>
                        {{ query.sender.name }}
                        <ColorBox as="span" text="subtitle-text">
                          #{{ query.sender.id }}
                        </ColorBox>
                      </ListItemBodyLeftLabel>
                    </template>
                    <template #subtitle>
                      <ListItemBodyLeftSubtitle>
                        {{ t('sender') }}
                      </ListItemBodyLeftSubtitle>
                    </template>
                  </ListItemBodyLeft>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>

          <template #footer>
            <SectionFooter>
              {{ t('footer') }}
            </SectionFooter>
          </template>
        </VSection>
      </PagePaddings>
    </PageContent>
    <template #bottomBar>
      <PageBottomBarTransition>
        <PageBottomBar v-if="isPageEntered" class="grid grid-cols-2 gap-4">
          <VButton
            :palette="isResponding ? 'disabled' : 'tinted'"
            :disabled="isResponding"
            :active="!isResponding"
            glass="apple"
            @click="respond(false)"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="accept === false"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{ t('button.decline') }}
            </VTypo>
          </VButton>
          <VButton
            :palette="isResponding ? 'disabled' : 'filled'"
            :disabled="isResponding"
            :active="!isResponding"
            glass="apple"
            @click="respond(true)"
          >
            <template #icon>
              <ButtonLoadingIndicator :show="accept === true"/>
            </template>
            <VTypo as="span" variant="body" weight="medium">
              {{ t('button.accept') }}
            </VTypo>
          </VButton>
        </PageBottomBar>
      </PageBottomBarTransition>
    </template>
  </PageRoot>
</template>
