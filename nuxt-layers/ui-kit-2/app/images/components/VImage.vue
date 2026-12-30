<script setup lang="ts">
import ShimmerBox from '~ui-kit-2/shimmers/components/ShimmerBox.vue';
import { toCssLength } from '~ui-kit-2/utils/toCssLength';

import { loadedSources } from '../_loadedSources';

export type ImageFit = 'cover' | 'contain';

/**
 * Attributes of a `<source>` element in the rendered `<picture>`.
 */
export interface ImageSource {
  srcset: string;
  /**
   * MIME type, e.g. `image/avif`. Lets the browser skip formats it doesn't support.
   */
  type?: string;
  media?: string;
  sizes?: string;
}

export interface ImageProps {
  /**
   * URL of the image, used as is when no `srcset` or `sources` match.
   */
  src: string;
  srcset?: string;
  sizes?: string;
  /**
   * Alternatives offered before `src`, most preferred first: the browser picks the first
   * one it supports.
   */
  sources?: ImageSource[];
  alt?: string;
  /**
   * @default 'contain'
   */
  fit?: ImageFit;
  /**
   * Any CSS length. Numbers are treated as pixels.
   */
  width?: number | string;
  /**
   * Any CSS length. Numbers are treated as pixels.
   */
  height?: number | string;
  /**
   * What's shown while the image loads: a shimmer when `'shimmer'`, otherwise the URL of a
   * tiny version of the image, usually a `data:` URL, shown stretched. Nothing is shown when
   * it's omitted or `false`, e.g. when the image is itself a placeholder that may be replaced
   * before it loads. With nothing to fade from, the image is then shown as soon as the
   * browser paints it, without waiting for hydration in prerendered markup.
   */
  // `string & {}` keeps `'shimmer'` in autocompletion while allowing any URL.
  placeholder?: 'shimmer' | (string & {}) | false;
  /**
   * @default 'lazy'
   */
  loading?: 'lazy' | 'eager';
}

type ImageStatus = 'loading' | 'loaded' | 'error';

const props = withDefaults(defineProps<ImageProps>(), {
  fit: 'contain',
  loading: 'lazy',
  sources: () => [],
});
defineSlots<{
  /**
   * Replaces the default stub shown when the image fails to load.
   */
  fallback?(): unknown;
}>();

const style = computed(() => ({
  '--v-image-height': toCssLength(props.height),
  '--v-image-width': toCssLength(props.width),
}));

function getInitialStatus(): ImageStatus {
  return loadedSources.has(props.src) ? 'loaded' : 'loading';
}

function onLoad() {
  status.value = 'loaded';
  loadedSources.add(props.src);
}

const status = ref<ImageStatus>(getInitialStatus());
watch(() => props.src, () => {
  status.value = getInitialStatus();
});

// Pages are prerendered, so the image may finish loading, or fail, before hydration,
// when there is no listener yet. The element's state is checked instead.
const imageRef = useTemplateRef<HTMLImageElement>('image');
watch(imageRef, image => {
  if (image?.complete) {
    if (image.naturalWidth > 0) {
      onLoad();
    } else {
      status.value = 'error';
    }
  }
});
</script>

<template>
  <div :class="cn.root" :style>
    <!--
      The placeholder fades out while the image fades in, so a transparent image doesn't
      show it through once loaded.
    -->
    <Transition
      :leave-active-class="cn.fadeOutActive"
      :leave-to-class="cn.fadeOutTo"
    >
      <img
        v-if="status === 'loading' && placeholder && placeholder !== 'shimmer'"
        :src="placeholder"
        alt=""
        aria-hidden="true"
        :class="[cn.placeholder, fit === 'cover' && cn.placeholderCover]"
      >
      <ShimmerBox v-else-if="status === 'loading' && placeholder === 'shimmer'" class="size-full"/>
    </Transition>
    <!--
      Keyed, so a new `src` starts from a fresh element instead of showing the previous
      image until the new one loads.
    -->
    <picture v-if="status !== 'error'" :key="src" class="contents">
      <source v-for="source in sources" :key="source.srcset" v-bind="source">
      <img
        ref="image"
        :src
        :srcset
        :sizes
        :alt
        :loading
        decoding="async"
        :class="[
          cn.image,
          fit === 'cover' && cn.imageCover,
          (status === 'loaded' || !placeholder) && cn.imageLoaded,
        ]"
        @load="onLoad"
        @error="status = 'error'"
      >
    </picture>
    <Transition
      :enter-active-class="cn.fadeInActive"
      :enter-from-class="cn.fadeInFrom"
    >
      <div v-if="status === 'error'" :class="cn.error">
        <slot name="fallback">
          <div class="size-full bg-(--quaternary-fill-bg-color)"/>
        </slot>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss" module="cn">
@mixin fade {
  transition: opacity 300ms cubic-bezier(0, 0, 0.2, 1);

  @include motion.reduced {
    transition: none;
  }
}

@mixin fill {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
}

@layer components {
  .root {
    position: relative;
    width: var(--v-image-width);
    height: var(--v-image-height);
    overflow: hidden;
  }

  .placeholder {
    @include fill;
  }

  .placeholderCover {
    object-fit: cover;
  }

  .image {
    @include fill;

    opacity: 0;

    @include fade;
  }

  .imageCover {
    object-fit: cover;
  }

  .imageLoaded {
    opacity: 1;
  }

  // The error state keeps module classes: its fade-in classes go on the same element.
  .error {
    position: absolute;
    inset: 0;
  }

  // One-way fades: the placeholder only fades out and the error state only fades in,
  // the opposite directions switch instantly.
  .fadeOutActive {
    @include fade;
  }

  .fadeOutTo {
    opacity: 0;
  }

  .fadeInActive {
    @include fade;
  }

  .fadeInFrom {
    opacity: 0;
  }
}
</style>
