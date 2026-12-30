<script setup lang="ts">
const props = defineProps<{
  platforms?: { id: number; title: string }[];
  readonly: boolean;
  disabled: boolean;
}>();

const platformIds = defineModel<number[]>({ required: true });

const { t } = useI18n({
  messages: {
    en: {
      footer: 'Platforms which the test group is applicable to',
      title: 'Platforms',
    },
    ru: {
      footer: 'Платформы, к которым применима эта тестовая группа',
      title: 'Платформы',
    },
  },
});

const clickable = computed(() => !props.disabled && !props.readonly);

const hadInitialData = !!props.platforms;

const handlePlatformClick = (platformId: number) => {
  if (platformIds.value.includes(platformId)) {
    platformIds.value = platformIds.value.filter(pId => pId !== platformId);
  } else {
    platformIds.value.push(platformId);
  }
  hapticSelectionChanged();
};
</script>

<template>
  <VSection list-bg-color="section-bg" class="mt-4">
    <template #header>
      <SectionHeader>
        {{ t('title') }}
      </SectionHeader>
    </template>
    <VList>
      <ListItemTransitionGroup>
        <ListItem
          v-for="(itemOrWidth, idx) in platforms || [210, 180, 190, 150, 160, 200]"
          :key="hadInitialData && typeof itemOrWidth === 'object'
            ? itemOrWidth.id
            : idx"
        >
          <ListItemButton
            :color="disabled ? 'subtitle-text' : undefined"
            role="checkbox"
            :aria-checked="typeof itemOrWidth === 'object' && platformIds.includes(itemOrWidth.id)"
            :active="typeof itemOrWidth === 'object' && clickable"
            :disabled="typeof itemOrWidth !== 'object' || !clickable"
            @click="typeof itemOrWidth === 'object' && handlePlatformClick(itemOrWidth.id)"
          >
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                <template v-if="typeof itemOrWidth === 'object'">
                  {{ itemOrWidth.title }}
                </template>
                <TextShimmerBox v-else :width="itemOrWidth"/>
              </ListItemBodyLeftLabel>
            </template>
            <template
              v-if="typeof itemOrWidth === 'object' && platformIds.includes(itemOrWidth.id)"
              #bodyRight
            >
              <ListItemBodyRight>
                <ListItemBodyRightCheckmark/>
              </ListItemBodyRight>
            </template>
          </ListItemButton>
        </ListItem>
      </ListItemTransitionGroup>
    </VList>
    <template #footer>
      <SectionFooter>
        {{ t('footer') }}
      </SectionFooter>
    </template>
  </VSection>
</template>
