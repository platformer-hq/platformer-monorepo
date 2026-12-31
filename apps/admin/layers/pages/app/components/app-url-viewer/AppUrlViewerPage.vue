<script setup lang="ts">
import { Result } from '@workspace/result';
import * as v from 'valibot';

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

// The user is kept in the URL: they are still there after a reload or a cancelled selection of
// another one, but not when the page is opened anew.
const { query, update: updateQuery } = useParsedQuery({
  user: {
    schema: v.fallback(
      v.nullish(v.pipe(
        v.string(),
        v.parseJson(),
        v.object({ id: v.number(), name: v.string() }),
      )),
      undefined,
    ),
    serialize: user => (user ? JSON.stringify(user) : null),
  },
});
const userSelectionKey = `${PageNames.AppUrlViewer}:${props.appId}`;
const pickedUser = userSelectionStore.takeResult(userSelectionKey)?.[0];
const selectedUser = pickedUser || query.value.user;

const { data } = useQuery({
  enabled: () => !!selectedUser,
  key: () => [{
    appId: props.appId,
    document: AppUrlViewerPageDataDocument,
    userId: selectedUser?.id,
  }],
  async query() {
    const data = Result.unwrap(await request(AppUrlViewerPageDataDocument, {
      appId: props.appId,
      userId: selectedUser?.id || 0,
    }));
    return data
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
  },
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

const handleSelectUser = () => {
  navigateToUserSelection({
    onConfirm: { key: userSelectionKey, kind: 'return' },
  });
};

onMounted(() => {
  if (pickedUser) {
    updateQuery({ user: pickedUser }, { replace: true });
  }
});

preloadAppPage({ appId: props.appId });
preloadUserSelectionPage();
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <template v-if="selectedUser">
          <VSection list-bg-color="section-bg">
            <template #header>
              <SectionHeader>
                {{ t('title.selected') }}
              </SectionHeader>
            </template>
            <VList>
              <ListItem>
                <ListItemStatic>
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ selectedUser.name }}
                      <span class="text-subtitle-text">#{{ selectedUser.id }}</span>
                    </ListItemBodyLeftLabel>
                  </template>
                </ListItemStatic>
              </ListItem>
            </VList>
          </VSection>
          <VSection list-bg-color="section-bg" class="mt-4">
            <VList>
              <ListItem>
                <ListItemButton color="link" @click="handleSelectUser">
                  <template #bodyLeftLabel>
                    <ListItemBodyLeftLabel>
                      {{ t('button.selectAnother') }}
                    </ListItemBodyLeftLabel>
                  </template>
                </ListItemButton>
              </ListItem>
            </VList>
          </VSection>

          <ScaleTransition v-if="explanations" appear>
            <div>
              <VSection
                v-for="explanation in explanations"
                :key="explanation.platform"
                list-bg-color="section-bg"
                class="mt-4"
              >
                <VList>
                  <ListItem>
                    <ListItemStatic>
                      <template #bodyLeftLabel>
                        <ListItemBodyLeftLabel>
                          {{ explanation.platform }}
                        </ListItemBodyLeftLabel>
                      </template>
                    </ListItemStatic>
                  </ListItem>
                  <ListItem>
                    <ListItemStatic>
                      <template #bodyLeftLabel>
                        <ListItemBodyLeftLabel
                          :class="!explanation.url && cn.urlMissing"
                        >
                          {{ explanation.url || t('noUrl') }}
                        </ListItemBodyLeftLabel>
                      </template>
                    </ListItemStatic>
                  </ListItem>
                  <ListItem>
                    <ListItemStatic>
                      <template #bodyLeftLabel>
                        <ListItemBodyLeftLabel class="text-subtitle-text">
                          {{ explanation.text }}
                        </ListItemBodyLeftLabel>
                      </template>
                    </ListItemStatic>
                  </ListItem>
                </VList>
              </VSection>
            </div>
          </ScaleTransition>
          <LoadingIndicator v-else class="mt-4 mx-auto mb-0" :size="24"/>
        </template>

        <VSection v-else list-bg-color="section-bg">
          <template #header>
            <SectionHeader>
              {{ t('title.notSelected') }}
            </SectionHeader>
          </template>
          <VList>
            <ListItem>
              <ListItemButton color="link" @click="handleSelectUser">
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ t('button.select') }}
                  </ListItemBodyLeftLabel>
                </template>
              </ListItemButton>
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
  </PageRoot>
</template>

<style lang="scss" module="cn">
@layer components {
  .urlMissing {
    color: var(--subtitle-text-color);
  }
}
</style>
