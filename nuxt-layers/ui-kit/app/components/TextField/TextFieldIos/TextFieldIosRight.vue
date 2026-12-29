<script lang="ts" setup>
</script>

<template>
  <div :class="cn.root">
    <slot/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    height: 100%;
    display: flex;
    align-items: center;
    padding-left: 5px;
  }
}
</style>
