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
const platform = useTmaPlatform();

const expanded = ref(false);

const toSorted = (arr: string[]) => [...arr].sort();
const toCapitalized = (str: string) => {
  return str.charAt(0)[platform.value.isMappedIos ? 'toLowerCase' : 'toUpperCase']() + str.slice(1);
};
const lines = computed(() => {
  if (!props.data) {
    return;
  }
  const { allowedAttrs, allowedTags, maxSize, xmlns } = props.data;
  return [
    { title: toCapitalized(t('maxSize.subtitle')), value: maxSize + ' B' },
    { title: toCapitalized(t('attibutes.subtitle')), value: toSorted(allowedAttrs).join(', ') },
    { title: toCapitalized(t('tags.subtitle')), value: toSorted(allowedTags).join(', ') },
    { title: toCapitalized(t('xmlns.subtitle')), value: `"${toSorted(xmlns).join('", "')}"` },
  ];
});

const itemsTransition = createReversibleTransition({
  animatedProperties({ el, transition }) {
    return reverseTransitionKeyframesIfLeave({
      height: ['0px', el.clientHeight + 'px'],
      opacity: [0, 1],
      overflow: ['hidden', 'hidden'],
    }, transition);
  },
  animationOptions: { duration: 300, easing: 'ease-out' },
});
</script>

<template>
  <section>
    <SubsectionTitle>
      {{ t('title') }}
    </SubsectionTitle>
    <AutoSection list-bg-color="section-bg">
      <AutoList>
        <AutoListItem variant="accent" clickable @click="expanded = !expanded">
          <template #bodyLeftLabel>
            <AutoListItemBodyLeftLabel>
              {{ t(expanded ? 'expand.collapse' : 'expand.expand') }}
            </AutoListItemBodyLeftLabel>
          </template>
          <template #bodyRight>
            <AutoListItemBodyRight>
              <IconChevronDown24
                :class="[
                  cn.expandIcon,
                  expanded && cn.expandIconExpanded,
                ]"
                :size=
                18
              />
            </AutoListItemBodyRight>
          </template>
        </AutoListItem>

        <Transition v-bind="itemsTransition" :css="false">
          <div v-if="expanded">
            <template v-for="(line, idx) in lines" :key="idx">
              <AutoListItem large>
                <template #bodyLeft>
                  <AutoListItemBodyLeft reversed>
                    <template #label>
                      <AutoListItemBodyLeftLabel>
                        {{ line.value }}
                      </AutoListItemBodyLeftLabel>
                    </template>
                    <template #subtitle>
                      <AutoListItemBodyLeftSubtitle>
                        {{ line.title }}
                      </AutoListItemBodyLeftSubtitle>
                    </template>
                  </AutoListItemBodyLeft>
                </template>
              </AutoListItem>
            </template>
          </div>
        </Transition>
      </AutoList>
    </AutoSection>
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
}
</style>
