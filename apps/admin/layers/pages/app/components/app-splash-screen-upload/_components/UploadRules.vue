<script setup lang="ts">
import { IconChevronDown24 } from '@workspace/icons';

import SubsectionTitle from './SubsectionTitle.vue';

const props = defineProps<{
  data?: {
    allowedAttrs: string[];
    allowedTags: string[];
    maxSize: number;
    xmlns: string[];
  };
}>();

const { t } = useI18n({
  messages: {
    en: {
      attibutes: {
        subtitle: 'Allowed attributes',
      },
      expand: {
        collapse: 'Collapse',
        expand: 'Expand',
      },
      maxSize: {
        subtitle: 'Max size',
      },
      tags: {
        subtitle: 'Allowed tags',
      },
      title: 'Rules',
      xmlns: {
        subtitle: 'Allowed xmlns values',
      },
    },
    ru: {
      attibutes: {
        subtitle: 'Доступные атрибуты',
      },
      expand: {
        collapse: 'Свернуть',
        expand: 'Развернуть',
      },
      maxSize: {
        subtitle: 'Максимальный размер',
      },
      tags: {
        subtitle: 'Доступные теги',
      },
      title: 'Требования',
      xmlns: {
        subtitle: 'Доступные значения xmlns',
      },
    },
  },
});

const expanded = ref(false);

const toSorted = (arr: string[]) => [...arr].sort();
const lines = computed(() => {
  if (!props.data) {
    return;
  }
  const { allowedAttrs, allowedTags, maxSize, xmlns } = props.data;
  return [
    { title: t('maxSize.subtitle'), value: maxSize + ' B' },
    { title: t('attibutes.subtitle'), value: toSorted(allowedAttrs).join(', ') },
    { title: t('tags.subtitle'), value: toSorted(allowedTags).join(', ') },
    { title: t('xmlns.subtitle'), value: `"${toSorted(xmlns).join('", "')}"` },
  ];
});
</script>

<template>
  <section>
    <SubsectionTitle>
      {{ t('title') }}
    </SubsectionTitle>
    <VSection list-bg-color="section-bg">
      <VList>
        <ListItem>
          <ListItemButton color="link" @click="expanded = !expanded">
            <template #bodyLeftLabel>
              <ListItemBodyLeftLabel>
                {{ t(expanded ? 'expand.collapse' : 'expand.expand') }}
              </ListItemBodyLeftLabel>
            </template>
            <template #bodyRight>
              <ListItemBodyRight>
                <IconChevronDown24
                  :class="[
                    cn.expandIcon,
                    expanded && cn.expandIconExpanded,
                  ]"
                  :size="18"
                />
              </ListItemBodyRight>
            </template>
          </ListItemButton>
        </ListItem>
      </VList>

      <CollapseTransition>
        <VList v-if="expanded">
          <ListItem v-for="(line, idx) in lines" :key="idx">
            <ListItemStatic large>
              <template #bodyLeft>
                <ListItemBodyLeft reversed>
                  <template #label>
                    <ListItemBodyLeftLabel>
                      {{ line.value }}
                    </ListItemBodyLeftLabel>
                  </template>
                  <template #subtitle>
                    <ListItemBodyLeftSubtitle :class="cn.ruleTitle">
                      {{ line.title }}
                    </ListItemBodyLeftSubtitle>
                  </template>
                </ListItemBodyLeft>
              </template>
            </ListItemStatic>
          </ListItem>
        </VList>
      </CollapseTransition>
    </VSection>
  </section>
</template>

<style lang="scss" module="cn">
@layer components {
  .expandIcon {
    transition: transform 300ms linear;

    @include motion.reduced {
      transition: none;
    }
  }

  .expandIconExpanded {
    transform: rotate(180deg);
  }

  .ruleTitle {
    @include platform.apple {
      &::first-letter {
        text-transform: lowercase;
      }
    }
  }
}
</style>
