<template>
  <ul :class="cn.root" role="list">
    <!-- The role restores the list semantics Safari drops for a list without markers. -->
    <slot/>
  </ul>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    overflow: hidden;
  }
}
</style>
