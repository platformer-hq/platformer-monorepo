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
const emitQueryEvent = useEmitQueryEvent();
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
    emitQueryEvent('managementInviteResponded', { accepted: accept, inviteId });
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

            <ListItem>
              <ListItemStatic large>
                <template #bodyLeft>
                  <ListItemBodyLeft reversed>
                    <template #label>
                      <ListItemBodyLeftLabel>
                        {{ {
                          [LocalAppManagementInviteRole.Admin]: t('role.admin'),
                          [LocalAppManagementInviteRole.Member]: t('role.member'),
                        }[query.role] }}
                      </ListItemBodyLeftLabel>
                    </template>
                    <template #subtitle>
                      <ListItemBodyLeftSubtitle>
                        {{ t('role.title') }}
                      </ListItemBodyLeftSubtitle>
                    </template>
                  </ListItemBodyLeft>
                </template>
              </ListItemStatic>
            </ListItem>
          </VList>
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
