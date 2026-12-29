<script setup lang="ts">
import * as fp from 'fp-ts';

import { AppUrlViewerPageDataDocument } from './operations';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        select: 'Select user',
        selectAnother: 'Select another user',
      },
      exp: {
        accessNotAllowed: 'User is not a manager and the application is private',
        appIsPublic: 'Application is public and accessible to everybody by this URL. A public URL is used',
        testGroup: 'The user belongs to the active test group {name}. The test group URL is used',
        userIsManager: 'Application is private, but the user is its manager. A public URL is used',
      },
      footer: 'The URL viewer lets you select a user and displays which URLs will be chosen for them on each platform. It also provides an explanation for why a specific URL was selected',
      noUrl: 'No URL to display',
      title: {
        notSelected: 'URL Viewer',
        selected: 'Selected user',
      },
    },
    ru: {
      button: {
        select: 'Выбрать пользователя',
        selectAnother: 'Выбрать другого пользователя',
      },
      exp: {
        accessNotAllowed: 'Приложение приватно и пользователь не является его менеджером',
        appIsPublic: 'Приложение публично и доступному всем по указанной ссылке. Использована общедоступная ссылка',
        testGroup: 'Пользователь является участником активной тестовой группы {name}. Используется ссылка этой тестовой группы',
        userIsManager: 'Приложение приватно, но пользователь является его менеджером. Использована общедоступная ссылка',
      },
      footer: 'Обозреватель ссылок позволяет Вам выбрать пользователя и узнать, какие ссылки будут подобраны под него на каждой платформе. Он также предоставляет пояснение о том, почему именно эта ссылка была выбрана',
      noUrl: 'Нет ссылки для отображения',
      title: {
        notSelected: 'Обозреватель ссылок',
        selected: 'Выбранный пользователь',
      },
    },
  },
});
const userSelectionStore = useUserSelectionPageStore();
const navigateToUserSelection = useNavigateToUserSelectionPage();
const request = useMakeApiGqlRequest();

const lastSelectedUser = ref<UserSelectionPageStoreSelectedUser | undefined>(
  userSelectionStore.selectedUsers?.[0],
);

const { data } = useQuery({
  enabled: () => lastSelectedUser.value !== undefined,
  key: () => [{
    appId: props.appId,
    document: AppUrlViewerPageDataDocument,
    userId: lastSelectedUser.value?.id,
  }],
  query: throwify(() => {
    return fp.function.pipe(
      request(AppUrlViewerPageDataDocument, {
        appId: props.appId,
        userId: lastSelectedUser.value?.id || 0,
      }),
      fp.taskEither.map(response => {
        return response
          .userAppURLExplanations
          .reduce<{
          url?: string;
          platform: string;
          explanation:
            | { kind: LocalAppSimpleExplanationKind }
            | { kind: 'test-group'; testGroupId: number; testGroupTitle?: string };
        }[]>((acc, exp) => {
            const shared = {
              platform: exp.platform.completeTitle,
              url: exp.url || undefined,
            };
            if ('kind' in exp.explanation) {
              const explanationKind = apiAppSimpleExpKindToLocal(exp.explanation.kind);
              if (explanationKind) {
                acc.push({ ...shared, explanation: { kind: explanationKind } });
              }
            } else if ('id' in exp.explanation) {
              acc.push({
                ...shared,
                explanation: {
                  kind: 'test-group',
                  testGroupId: exp.explanation.id,
                  testGroupTitle: exp.explanation.title || undefined,
                },
              });
            }
            return acc;
          }, [])
          .sort((a, b) => a.platform.localeCompare(b.platform));
      }),
    );
  }),
  staleTime: 0,
});

const explanations = computed(() => {
  const translations = {
    'access-not-allowed': t('exp.accessNotAllowed'),
    'app-is-public': t('exp.appIsPublic'),
    'user-is-manager': t('exp.userIsManager'),
  } as const;

  return data
    .value
    ?.map(({ explanation, platform, url }) => ({
      platform,
      text: explanation.kind === 'test-group'
        ? t('exp.testGroup', {
          name: explanation.testGroupTitle
            ? `"${explanation.testGroupTitle}" #${explanation.testGroupId}`
            : `#${explanation.testGroupId}`,
        })
        : translations[explanation.kind],
      url,
    }));
});

const expTransition = createReversibleTransition({
  animatedProperties: {
    opacity: [0, 1],
    transform: ['scale(0.95)', 'scale(1)'],
  },
  animationOptions: {
    duration: 300,
    easing: 'ease-out',
  },
});
const handleSelectUser = () => {
  navigateToUserSelection({
    autoConfirmOnLimit: true,
    limit: 1,
  });
};

watch(() => userSelectionStore.selectedUsers, users => {
  if (users?.length) {
    lastSelectedUser.value = users[0];
  }
});

preloadHomePage();
preloadUserSelectionPage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <template v-if="lastSelectedUser">
          <AutoSection list-bg-color="section-bg">
            <template #header>
              <AutoSectionHeader>
                {{ t('title.selected') }}
              </AutoSectionHeader>
            </template>
            <AutoList>
              <AutoListItem>
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    {{ lastSelectedUser.name }}
                    <span class="text-(--subtitle-text-color)">#{{ lastSelectedUser.id }}</span>
                  </AutoListItemBodyLeftLabel>
                </template>
              </AutoListItem>
            </AutoList>
          </AutoSection>
          <AutoSection list-bg-color="section-bg" class="mt-4">
            <AutoList>
              <AutoListItem variant="accent" clickable @click="handleSelectUser">
                <template #bodyLeftLabel>
                  <AutoListItemBodyLeftLabel>
                    {{ t('button.selectAnother') }}
                  </AutoListItemBodyLeftLabel>
                </template>
              </AutoListItem>
            </AutoList>
          </AutoSection>

          <template v-if="explanations">
            <TransitionGroup :css="false" appear v-bind="expTransition">
              <AutoSection
                v-for="explanation in explanations"
                :key="explanation.platform"
                list-bg-color="section-bg"
                class="mt-4"
              >
                <AutoList>
                  <AutoListItem>
                    <template #bodyLeftLabel>
                      <AutoListItemBodyLeftLabel>
                        {{ explanation.platform }}
                      </AutoListItemBodyLeftLabel>
                    </template>
                  </AutoListItem>
                  <AutoListItem>
                    <template #bodyLeftLabel>
                      <AutoListItemBodyLeftLabel
                        :class="!explanation.url && cn.urlMissing"
                      >
                        {{ explanation.url || t('noUrl') }}
                      </AutoListItemBodyLeftLabel>
                    </template>
                  </AutoListItem>
                  <AutoListItem>
                    <template #bodyLeftLabel>
                      <AutoListItemBodyLeftLabel class="text-(--subtitle-text-color)">
                        {{ explanation.text }}
                      </AutoListItemBodyLeftLabel>
                    </template>
                  </AutoListItem>
                </AutoList>
              </AutoSection>
            </TransitionGroup>
          </template>
          <AutoLoadingIndicator v-else class="mt-4 mx-auto mb-0" :size="24"/>
        </template>

        <AutoSection v-else list-bg-color="section-bg">
          <template #header>
            <AutoSectionHeader>
              {{ t('title.notSelected') }}
            </AutoSectionHeader>
          </template>
          <AutoList>
            <AutoListItem variant="accent" clickable @click="handleSelectUser">
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ t('button.select') }}
                </AutoListItemBodyLeftLabel>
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
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .urlMissing {
    color: var(--subtitle-text-color);
  }
}
</style>
