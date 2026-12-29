<script setup lang="ts">
import { IconXmark28, IconExclamationMarkTriangleFill28 } from '@workspace/icons';

defineProps<{
  status?: 'error' | 'warning' | 'loading';
}>();

const platform = usePlatform();
</script>

<template>
  <Transition
    v-bind="createReversibleTransition({
      animatedProperties: {
        transform: [0.65, 1.1, 1].map(scale => `translate3d(-75%, -75%, 0) scale(${scale})`),
        opacity: [0, 1],
      },
      animationOptions: { duration: 300, easing: 'ease-in-out', fill: 'forwards' },
    })"
    :css="false"
    mode="out-in"
    appear
  >
    <div v-if="status === 'error'" :class="[cn.root, cn.rootError]">
      <IconXmark28 class="[&_path]:stroke-[4]" :size="16"/>
    </div>
    <div v-else-if="status === 'warning'" :class="[cn.root, cn.rootWarning]">
      <IconExclamationMarkTriangleFill28 :size="16"/>
    </div>
    <div v-else-if="status === 'loading'" :class="[cn.root, cn.rootLoading]">
      <LoadingIndicatorIos v-if="platform === 'ios'" :size="16"/>
      <LoadingIndicatorAndroid v-else :size="16"/>
    </div>
  </Transition>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    position: absolute;
    top: 100%;
    left: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    padding: 6px;
    box-sizing: content-box;
    border-radius: 50%;
    color: var(--status-icon-color);
    transform: translate3d(-75%, -75%, 0);
    outline: 3px solid var(--tg-app-bg-color);
    outline-offset: -0.5px;
  }

  .rootError {
    background: var(--tg-theme-destructive-text-color);
  }

  .rootWarning {
    background: var(--warning-color);
  }

  .rootLoading {
    background: var(--tg-theme-secondary-bg-color);
    color: var(--tg-theme-text-color);
  }
}
</style>
