<script setup lang="ts">
import { IconGearFillIOS28, IconLevels30 } from '@workspace/icons';
import type { Component } from 'vue';

const props = defineProps<{
  appId: number;
}>();

const { t } = useI18n({
  messages: {
    en: {
      integration: 'Integration',
      launcher: 'Launcher configuration',
    },
    ru: {
      integration: 'Интеграция',
      launcher: 'Настройка лаунчера',
    },
  },
});
const platform = useTmaPlatform();

const createCustomIcon = <C extends Component>(
  component: C,
  color: ColorReferenceAnyColor,
  bgColor: ColorReferenceAnyColor,
  size: number,
) => ({ bgColor, color, component, kind: 'custom' as const, size });
const createStaticIcon = <C extends Component>(component: C) => ({
  component,
  kind: 'static' as const,
});

const items = computed(() => [{
  icon: createCustomIcon(IconGearFillIOS28, 'white', '#8E8E93', 24),
  navigate: navigateToAppTgIntegrationPage,
  preload: preloadAppTgIntegrationPage,
  title: t('integration'),
}, {
  icon: createStaticIcon(IconLevels30),
  navigate: navigateToAppTgLauncherPage,
  preload: preloadAppTgLauncherPage,
  title: t('launcher'),
}] as const);

watch(items, items => {
  items.forEach(item => {
    item.preload({ appId: props.appId });
  });
});
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <AutoSection list-bg-color="section-bg">
          <AutoList>
            <AutoListItem
              v-for="{icon, navigate, title} in items"
              :key="title"
              clickable
              @click="navigate({ appId })"
            >
              <template #left>
                <AutoListItemLeft>
                  <AutoListItemLeftIcon>
                    <AutoListItemLeftIconElement
                        rounded
                        :style="'bgColor' in icon && {backgroundColor: icon.bgColor}"
                      >
                      <component
                        :is="icon.component"
                        :size="'size' in icon ? icon.size : undefined"
                        :color="'color' in icon ? icon.color : undefined"
                      />
                    </AutoListItemLeftIconElement>
                  </AutoListItemLeftIcon>
                </AutoListItemLeft>
              </template>
              <template #bodyLeftLabel>
                <AutoListItemBodyLeftLabel>
                  {{ title }}
                </AutoListItemBodyLeftLabel>
              </template>
              <template v-if="platform.isMappedIos" #bodyRight>
                <AutoListItemBodyRight>
                  <AutoListItemBodyRightChevron/>
                </AutoListItemBodyRight>
              </template>
            </AutoListItem>
          </AutoList>
        </AutoSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
