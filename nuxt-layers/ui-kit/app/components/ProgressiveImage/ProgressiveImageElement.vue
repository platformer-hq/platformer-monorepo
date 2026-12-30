<script lang="ts" setup>
const { fit = 'contain', position = 'center', show = true } = defineProps<{
  /**
   * @default 'contain'
   */
  fit?: 'cover' | 'contain';
  /**
   * @default 'center'
   */
  position?: 'center' | string;
  /**
   * @default true
   */
  show?: boolean;
}>();
const emit = defineEmits<{ ready: [] }>();

const img = useTemplateRef('img');

// There could be some cases when the image is already loaded. For example, this
// is true for "data:" sources. In this case @load event will not be fired.
onMounted(() => {
  if (img.value?.complete) {
    emit('ready');
  }
});

const cn = useCssModule('cn');

const fitClasses: Record<'cover' | 'contain', string | undefined> = {
  contain: cn.rootContain,
  cover: cn.rootCover,
};
</script>

<template>
  <img
    ref="img"
    :class="[cn.root, fitClasses[fit], show && cn.rootShow]"
    :style="{objectPosition: position}"
    @load="$emit('ready')"
  >
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: absolute;
    inset: 0;
    -webkit-touch-callout: none;
    user-select: none;
    pointer-events: none;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 300ms ease-out;

    @include motion.reduced {
      transition: none;
    }
  }

  .rootShow {
    opacity: 1;
  }

  .rootContain {
    object-fit: contain;
  }

  .rootCover {
    object-fit: cover;
  }
}
</style>
