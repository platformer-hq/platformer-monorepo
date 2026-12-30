<template>
  <VTypo
    :class="cn.root"
    color="subtitle-text"
    variant="subheadline1"
    weight="semibold"
  >
    <slot/>
  </VTypo>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    margin: 16px 0 8px;

    @include platform.apple {
      padding-left: 16px;
    }

    @include platform.common {
      padding-left: 20px;
    }
  }
}
</style>
