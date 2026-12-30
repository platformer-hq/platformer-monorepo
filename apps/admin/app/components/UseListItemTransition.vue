<script setup lang="ts">
import type { TransitionProps } from 'vue';

defineSlots<{
  default(props: Pick<TransitionProps, 'onEnter' | 'onLeave'>): unknown;
}>();
</script>

<template>
  <slot v-bind="createListItemTransition()"/>
</template>
