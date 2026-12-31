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
  createNavParams: createAppTgIntegrationPageNavParams,
  icon: createCustomIcon(IconGearFillIOS28, 'white', '#8E8E93', 24),
  preload: preloadAppTgIntegrationPage,
  title: t('integration'),
}, {
  createNavParams: createAppTgLauncherPageNavParams,
  icon: createStaticIcon(IconLevels30),
  preload: preloadAppTgLauncherPage,
  title: t('launcher'),
}] as const);

watch(items, items => {
  items.forEach(item => {
    item.preload({ appId: props.appId });
  });
}, { immediate: true });

preloadAppPage({ appId: props.appId });
</script>

<template>
  <PageRoot colors="secondary-bg">
    <PageContent>
      <PagePaddings>
        <VSection list-bg-color="section-bg">
          <VList>
            <ListItem v-for="{ createNavParams, icon, title } in items" :key="title">
              <ListItemLink :to="createNavParams({ appId })">
                <template #left>
                  <ListItemLeft size="icon">
                    <ListItemLeftIcon>
                      <ListItemLeftIconElement
                          rounded
                          :style="'bgColor' in icon && {backgroundColor: icon.bgColor}"
                        >
                        <component
                          :is="icon.component"
                          :size="'size' in icon ? icon.size : undefined"
                          :color="'color' in icon ? icon.color : undefined"
                        />
                      </ListItemLeftIconElement>
                    </ListItemLeftIcon>
                  </ListItemLeft>
                </template>
                <template #bodyLeftLabel>
                  <ListItemBodyLeftLabel>
                    {{ title }}
                  </ListItemBodyLeftLabel>
                </template>
                <template #bodyRight>
                  <ListItemBodyRight>
                    <ListItemBodyRightChevron/>
                  </ListItemBodyRight>
                </template>
              </ListItemLink>
            </ListItem>
          </VList>
        </VSection>
      </PagePaddings>
    </PageContent>
  </PageRoot>
</template>
