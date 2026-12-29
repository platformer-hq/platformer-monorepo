<script setup lang="ts">
import { popup } from '@tma.js/sdk-vue';
import * as v from 'valibot';

import { RevokeAppTransferRequestDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { query, update: updateQuery } = useParsedQuery({
  userSelectionNavId: v.nullish(v.pipe(v.string(), v.transform(Number))),
});

const { t } = useI18n({
  messages: {
    en: {
      activeRequest: {
        footer: 'A transfer request has been sent to this user for your application. To complete the transfer, they need to open the admin panel and confirm the request',
        receiver: 'Sent to {name}',
        title: 'Active transfer request',
      },
      deleteRequestConfirm: {
        cancel: 'Cancel',
        confirm: 'Revoke request',
        message: 'Are you sure you want to revoke app transfer request?',
        title: 'Confirm revoke',
      },
      transfer: {
        footer: 'To transfer the application, you must select a user. After confirming the transfer request, the recipient will become the owner of the application, and you will be assigned the role of administrator',
        title: 'Application transfer',
      },
      transferButton: {
        text: 'Transfer application',
        unavailable: {
          subtitle: {
            readonly: 'Not have not enough rights',
            requestExists: 'Transfer request already exists',
          },
          title: 'Transfer unavailable',
        },
      },
    },
    ru: {
      activeRequest: {
        footer: 'Этому пользователю был отправлен запрос на передачу Вашего приложения. Для завершения переноса, он должен войти в панель управления и подтвердить запрос',
        receiver: 'Отправлен {name}',
        title: 'Активный запрос на перенос',
      },
      deleteRequestConfirm: {
        cancel: 'Отмена',
        confirm: 'Отозвать запрос',
        message: 'Вы уверены, что хотите отозвать запрос на передачу владения приложением?',
        title: 'Подтвердите отзыв',
      },
      transfer: {
        footer: 'Для передачи приложения необходимо выбрать пользователя. После подтверждения запроса на передачу, получатель станет владельцем приложения, а Вы будете назначены на роль администратора',
        title: 'Передача приложения',
      },
      transferButton: {
        text: 'Передать приложение',
        unavailable: {
          subtitle: {
            readonly: 'У Вас недостаточно прав',
            requestExists: 'Запрос на передачу уже существует',
          },
          title: 'Передача невозможна',
        },
      },
    },
  },
});

const { options, setData } = useAppTransferPageQueryMeta();
const { data, isPending } = useQuery(() => options(props.appId));
const navigateToUserSelection = useNavigateToUserSelectionPage();
const { isLoading: isRevokingTransferRequest, mutate: revokeTransferRequest } = useResultMutation({
  key: [RevokeAppTransferRequestDocument],
  mutation(options: { requestId: number }, { apiGqlRequest }) {
    return apiGqlRequest(RevokeAppTransferRequestDocument, { requestId: options.requestId });
  },
  onError() {
    hapticNotificationOccurred('error');
  },
  onSuccess() {
    hapticNotificationOccurred('success');
    setData(props.appId, prev => ({ ...prev, transferRequest: undefined }));
  },
});

const readonly = computed(() => (
  !!data.value?.currentUserRole && !isEditorRole(data.value.currentUserRole)
));

const userSelectionNavId = query.value.userSelectionNavId || Math.random();
const activeRequestTransition = createReversibleTransition({
  animatedProperties: {
    marginTop: ['0px', '16px'],
    opacity: [0, 1],
    transform: ['scale(0.98)', 'scale(1)'],
  },
  animationOptions: { duration: 200, easing: 'ease-out' },
});
const handleRevokeRequest = async (requestId: number) => {
  if (
    await popup.show({
      buttons: [
        { id: 'no', text: t('deleteRequestConfirm.cancel'), type: 'default' },
        { id: 'yes', text: t('deleteRequestConfirm.confirm'), type: 'destructive' },
      ],
      message: t('deleteRequestConfirm.message'),
      title: t('deleteRequestConfirm.title'),
    }) === 'yes'
  ) {
    revokeTransferRequest({ requestId });
  }
};

watch(data, data => {
  if (data && !data.transferRequest) {
    preloadAppTransferCreatePage({ appId: props.appId });
  }
});

onMounted(() => {
  updateQuery({ userSelectionNavId }, { replace: true });
});

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('transfer.title') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem v-if="data?.transferRequest || readonly" variant="placeholder" large>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('transferButton.unavailable.title') }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template #bodyLeftSubtitle>
                <AutoListItemBodyLeftSubtitle>
                  {{ t(readonly
                    ? 'transferButton.unavailable.subtitle.readonly'
                    : 'transferButton.unavailable.subtitle.requestExists') }}
                </AutoListItemBodyLeftSubtitle>
              </template>
            </AutoListItem>
            <AutoListItem
              v-else
              :variant="isPending ? 'placeholder' : 'accent'"
              :clickable="!isPending"
              @click="!isPending && navigateToUserSelection({
                autoConfirmOnLimit: true,
                canAcceptAppTransfers: true,
                excludedUserIds: data?.currentUserId ? [data.currentUserId] : undefined,
                onConfirmAction: {
                  kind: 'navigate-to',
                  page: PageNames.AppTransferCreate,
                  appId,
                  replace: true,
                },
                limit: 1,
                navId: userSelectionNavId,
              })"
            >
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('transferButton.text') }}
                </AutoListItemBodyLeftLabel>
              </template>
            </AutoListItem>
          </AutoList>
          <template #footer>
            <AutoSectionFooter>
              {{ t('transfer.footer') }}
            </AutoSectionFooter>
          </template>
        </AutoSection>

        <Transition v-bind="activeRequestTransition" :css="false">
          <AutoSection
            v-if="data?.transferRequest"
            list-bg-color="section-bg"
            style="margin-top: 16px"
          >
            <template #header>
              <AutoSectionHeader>
                {{ t('activeRequest.title') }}
              </AutoSectionHeader>
            </template>
            <AutoList>
              <AutoListItem :variant="isRevokingTransferRequest ? 'placeholder' : undefined">
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    {{ t('activeRequest.receiver', { name: data.transferRequest.to.name }) }}
                    <ColorBox as="span" text="subtitle-text">
                      #{{ data.transferRequest.to.id }}
                    </ColorBox>
                  </AutoListItemBodyLeftLabel>
                </template>
                <template v-if="!readonly && !isRevokingTransferRequest" #bodyRight>
                  <AutoListItemBodyRight>
                    <AutoListItemBodyRightClear
                      @click="handleRevokeRequest(data.transferRequest.id)"
                    />
                  </AutoListItemBodyRight>
                </template>
              </AutoListItem>
            </AutoList>
            <template #footer>
              <AutoSectionFooter>
                {{ t('activeRequest.footer') }}
              </AutoSectionFooter>
            </template>
          </AutoSection>
        </Transition>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
