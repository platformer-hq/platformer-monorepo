<script setup lang="ts">
import { openAnyLink } from '@workspace/tma';

defineProps<{ href: string }>();
</script>

<template>
  <a
    :href
    class="no-underline text-(--link-color)"
    target="_blank"
    rel="noopener noreferrer"
    @click.prevent="openAnyLink(href)"
  >
    <slot/>
  </a>
</template>
