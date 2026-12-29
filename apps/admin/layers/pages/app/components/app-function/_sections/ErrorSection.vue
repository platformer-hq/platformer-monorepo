<script setup lang="ts">
defineProps<{
  error?: string;
}>();

</script>

<template>
  <Transition
    v-bind="createReversibleTransition({
      animatedProperties({ el, transition }) {
        return reverseTransitionKeyframesIfLeave({
          height: ['0px', el.clientHeight + 'px'],
          opacity: [0, 1],
          paddingTop: ['0', '12px'],
        }, transition);
      },
      animationOptions: { duration: 300, easing: 'ease-out' },
    })"
    :css="false"
  >
    <div v-if="error" class="pt-3">
      <AutoRoundedPanel class="bg-(--destructive-opaque-bg-color) text-(--destructive-text-color) p-4">
        <AutoTypography variant="body">
          {{ error }}
        </AutoTypography>
      </AutoRoundedPanel>
    </div>
  </Transition>
</template>
