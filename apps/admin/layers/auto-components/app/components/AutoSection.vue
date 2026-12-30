<script setup lang="ts">
import { SectionAndroid, SectionIos } from '#components';
import type { ColorReferenceAnyColor } from '~colors/utils/utils';

const props = defineProps<{
  listBgColor?: ColorReferenceAnyColor;
}>();
defineSlots<{
  header(): unknown;
  default(): unknown;
  footer(): unknown;
}>();

const platform = useTmaPlatform();
const bgColor = computed(() => colorReference(props.listBgColor) || undefined);
const slotIds = ['header', 'default', 'footer'] as const;
</script>

<template>
  <component
    :is="platform.isMappedIos ? SectionIos : SectionAndroid"
    :list-bg-color="bgColor"
  >
    <template v-for="id in slotIds" :key="id" #[id]>
      <slot :name="id"/>
    </template>
  </component>
</template>
