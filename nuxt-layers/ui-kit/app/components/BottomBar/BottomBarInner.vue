<script setup lang="ts">

const cn = useCssModule('cn');

const props = defineProps<{
  variant?: '2-columns' | {
    kind: 'rows';
    /**
     * @default 'fr'
     */
    size?: 'fr' | 'auto';
  };
}>();

const variantClasses = computed(() => {
  const { variant } = props;
  if (!variant) {
    return;
  }
  if (variant === '2-columns') {
    return cn.rootTwoColumns;
  }
  return [cn.rootRows, variant.size === 'auto' ? cn.rootRowsAuto : cn.rootRowsFr];
});
</script>

<template>
  <div :class="[cn.root, variantClasses]">
    <slot/>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    padding: 8px 16px 16px;
  }

  .rootTwoColumns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .rootRows {
    display: grid;
    gap: 16px;
  }

  .rootRowsFr {
    grid-auto-rows: 1fr;
  }

  .rootRowsAuto {
    grid-auto-rows: auto;
  }
}
</style>
