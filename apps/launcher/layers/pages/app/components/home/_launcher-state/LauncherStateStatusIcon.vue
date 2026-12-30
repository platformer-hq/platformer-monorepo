<script setup lang="ts">
import { IconXmark28, IconExclamationMarkTriangleFill28 } from '@workspace/icons';

defineProps<{
  status?: 'error' | 'warning' | 'loading';
}>();
</script>

<template>
  <Transition
    :enter-active-class="cn.enterActive"
    :leave-active-class="cn.leaveActive"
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
      <LoadingIndicator :size="16"/>
    </div>
  </Transition>
</template>

<style lang="scss" module="cn">
// `scale` along with `translate` of the icon: unlike in `transform`, neither overrides the other.
@keyframes pop {
  0% {
    opacity: 0;
    scale: 0.65;
  }

  50% {
    scale: 1.1;
  }

  100% {
    opacity: 1;
    scale: 1;
  }
}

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
    translate: -75% -75%;
    outline: 3px solid var(--page-bg-color);
    outline-offset: -0.5px;
  }

  .rootError {
    background: var(--destructive-text-color);
  }

  .rootWarning {
    background: var(--warning-color);
  }

  .rootLoading {
    background: var(--secondary-bg-color);
    color: var(--text-color);
  }

  .enterActive {
    animation: pop 300ms ease-in-out;
  }

  .leaveActive {
    animation: pop 300ms ease-in-out reverse;
  }

  .enterActive,
  .leaveActive {
    // Without an animation Vue swaps the icons at once.
    @include motion.reduced {
      animation: none;
    }
  }
}
</style>
