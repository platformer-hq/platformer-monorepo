<script setup lang="ts">
import { miniApp, useComputed } from '@tma.js/sdk-vue';

import {
  ButtonAndroid,
  ButtonIos,
  LoadingIndicatorAndroid,
  LoadingIndicatorIos,
} from '#components';

const props = defineProps<{
  action?: 'retry' | 'redirect' | 'redirecting';
}>();
defineEmits<{
  retry: [];
  redirect: [];
}>();

const { t } = useI18n({
  messages: {
    en: {
      button: {
        label: {
          redirect: 'Redirect',
          redirecting: 'Redirecting',
          retry: 'Try again',
        },
      },
    },
    ru: {
      button: {
        label: {
          redirect: 'Перенаправить',
          redirecting: 'Перенаправляем',
          retry: 'Попробовать снова',
        },
      },
    },
  },
});

const isButtonEnabled = computed(() => props.action !== 'redirecting');
const isDark = useComputed(miniApp.isDark);
const platform = usePlatform();
</script>

<template>
  <BottomBarTransition>
    <BottomBar v-if="action">
      <BottomBarInner>
        <component
          :is="platform === 'android' ? ButtonAndroid : ButtonIos"
          :class="[
            cn.button,
            !isButtonEnabled && cn.buttonDisabled,
            !isButtonEnabled && (isDark ? cn.buttonDisabledDark : cn.buttonDisabledLight),
          ]"
          palette="filled"
          full-width
          :active="isButtonEnabled"
          :disabled="!isButtonEnabled"
          @click="action === 'redirect' ? $emit('redirect') : $emit('retry')"
        >
          <VTypography variant="body" weight="semibold">
            {{ t({
              retry: 'button.label.retry',
              redirect: 'button.label.redirect',
              redirecting: 'button.label.redirecting',
            }[action]) }}
          </VTypography>
          <Transition
            v-bind="createReversibleTransition({
              animatedProperties({ transition, el }) {
                return reverseTransitionKeyframesIfLeave({
                  opacity: [0, 0, 1],
                  transform: ['scale(0.93)', 'scale(1)'],
                  marginLeft: ['0px', '8px', '8px'],
                  width: ['0px', el.clientWidth + 'px'],
                }, transition);
              },
              animationOptions: { duration: 300, easing: 'ease-out', fill: 'both' },
            })"
            :css="false"
          >
            <component
              :is="platform === 'android' ? LoadingIndicatorAndroid : LoadingIndicatorIos"
              v-if="action === 'redirecting'"
              :size="20"
            />
          </Transition>
        </component>
      </BottomBarInner>
    </BottomBar>
  </BottomBarTransition>
</template>

<style lang="scss" module="cn">
@layer components {
  .button {
    background-color: var(--tg-theme-button-color);
    color: var(--tg-theme-button-text-color);
  }

  .buttonDisabled {
    color: var(--tg-theme-text-color);
  }

  .buttonDisabledDark {
    background-color: var(--overlay-dark-bg-color);
  }

  .buttonDisabledLight {
    background-color: var(--overlay-light-bg-color);
  }
}
</style>
