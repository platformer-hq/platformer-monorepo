<script setup lang="ts">
import { Result } from '@workspace/result';
import * as v from 'valibot';

import { RespondManagementInviteDocument } from './operations';

const { t } = useI18n({
  messages: {
    en: {
      app: 'Application',
      button: {
        accept: 'Accept',
        decline: 'Decline',
      },
      role: {
        admin: 'Admin',
        member: 'Member',
        title: 'Role',
      },
      sender: 'Sender',
      title: 'Invite information',
    },
    ru: {
      app: 'Приложение',
      button: {
        accept: 'Принять',
        decline: 'Отклонить',
      },
      role: {
        admin: 'Админ',
        member: 'Участник',
        title: 'Роль',
      },
      sender: 'Отправитель',
      title: 'Информация о приглашении',
    },
  },
});
const { query } = useParsedQuery({
  app: v.pipe(v.string(), v.parseJson(), v.looseObject({
    id: v.number(),
    title: v.string(),
  })),
  inviteId: v.pipe(v.string(), v.transform(Number)),
  role: v.enum(LocalAppManagementInviteRole),
  sender: v.pipe(v.string(), v.parseJson(), v.looseObject({ id: v.number(), name: v.string() })),
});
const isPageEntered = useIsCurrentPageEntered();

//#region Requests.
const router = useRouter();
const { setData: setManagementInvitesPageQueryData } = useManagementInvitesPageQueryMeta();
const { invalidate: invalidateAppsPageQuery } = useAppsPageQueryMeta();
const { isLoading: isResponding, mutate: respondInvite } = useResultMutation({
  key: [RespondManagementInviteDocument],
  async mutation(options: { accept: boolean; inviteId: number }, { apiGqlRequest }) {
    const result = await apiGqlRequest(RespondManagementInviteDocument, {
      accept: options.accept,
      inviteId: options.inviteId,
    });
    return result.ok ? Result.ok(result.data.respondAppManagementInvite) : result;
  },
  onError() {
    hapticNotificationOccurred('error');
  },
  onSettled() {
    accept.value = undefined;
  },
  onSuccess(_, { accept, inviteId }) {
    hapticNotificationOccurred('success');
    setManagementInvitesPageQueryData(data => data.filter(item => item.id !== inviteId));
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
  respondInvite({ accept: value, inviteId: query.value.inviteId });
};

preloadManagementInvitesPage();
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

            <AutoListItem large>
              <template #bodyLeft>
                <AutoListItemBodyLeft reversed>
                  <template #label>
                    <AutoListItemBodyLeftLabel>
                      {{ {
                        [LocalAppManagementInviteRole.Admin]: t('role.admin'),
                        [LocalAppManagementInviteRole.Member]: t('role.member'),
                      }[query.role] }}
                    </AutoListItemBodyLeftLabel>
                  </template>
                  <template #subtitle>
                    <AutoListItemBodyLeftSubtitle>
                      {{ t('role.title') }}
                    </AutoListItemBodyLeftSubtitle>
                  </template>
                </AutoListItemBodyLeft>
              </template>
            </AutoListItem>
          </AutoList>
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
