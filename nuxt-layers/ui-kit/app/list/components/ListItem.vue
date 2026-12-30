<script setup lang="ts">
defineSlots<{
  /**
   * ListItemStatic, ListItemButton or ListItemLink.
   */
  default(): unknown;
}>();
</script>

<template>
  <li>
    <slot/>
  </li>
</template>
