<template>
  <div :class="cn.root">
    <slot/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    display: flex;
    align-items: center;
    height: 100%;
    gap: 12px;
  }
}
</style>
