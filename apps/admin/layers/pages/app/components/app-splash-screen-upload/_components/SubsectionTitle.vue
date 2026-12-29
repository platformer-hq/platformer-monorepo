<script setup lang="ts">
const platform = useTmaPlatform();

</script>

<template>
  <AutoTypography
    :class="[cn.root, platform.isMappedIos ? cn.rootIos : cn.rootAndroid]"
    color="subtitle-text"
    variant="subheadline1"
    weight="semibold"
  >
    <slot/>
  </AutoTypography>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    margin: 16px 0 8px;
  }

  .rootIos {
    padding-left: 16px;
  }

  .rootAndroid {
    padding-left: 20px;
  }
}
</style>
