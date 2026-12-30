<script lang="ts" setup>
import {
  backButton,
  isRGB,
  miniApp,
  themeParams,
  useComputed,
  type RGB,
} from '@tma.js/sdk-vue';
import { setMiniAppColor, type KnownThemeParamsKey } from '@workspace/tma';

import type { UseSafeAreaInsetsAttrsSide } from '~ui-kit/composables/useSafeAreaInsetsAttrs/types';

type RgbOrThemeParamsKey = RGB | KnownThemeParamsKey;

export interface PageRootProps {
  /**
   * Should the elastic scroll be applied to the page content.
   */
  elasticScroll?: boolean;
  /**
   * Should the back button be displayed.
   * @default true
   */
  back?: boolean;
  /**
   * List of colors to apply to the mini app UI elements. Passing an object with some keys missing
   * will lead to setting them to a default value.
   * @default 'bg_color'
   */
  colors?: (
    | RgbOrThemeParamsKey
    | { [K in 'header' | 'background' | 'bottomBar']?: RgbOrThemeParamsKey }
  );
  /**
   * Insets to apply.
   * - `true` to apply all insets
   * - `false` to disable all insets
   * - array to apply specific insets
   * @default true
   */
  insets?: boolean | UseSafeAreaInsetsAttrsSide[];
  /**
   * Should the scrollbar be visible.
   */
  scrollbar?: boolean;
}

const props = withDefaults(defineProps<PageRootProps>(), {
  back: true,
  insets: true,
});
defineSlots<{
  default(): unknown;
  footer(): unknown;
}>();
const emit = defineEmits<{ back: [] }>();

const rootRef = useTemplateRef('root');

//#region Back button adjustments.
const isBackButtonMounted = useComputed(backButton.isMounted);
watchPostEffect(() => {
  if (!isBackButtonMounted.value) {
    return;
  }
  if (!props.back) {
    return backButton.hide();
  }
  backButton.show();
  onWatcherCleanup(
    backButton.onClick(() => {
      emit('back');
    }),
  );
});
//#endregion

//#region UI colors adjustments.
const rgbOrThemeKeyToRgb = (color: RgbOrThemeParamsKey | string): RGB | undefined => {
  return isRGB(color) ? color : themeParams.state()[color];
};
const areColorsSame = (
  a: RgbOrThemeParamsKey | string,
  b: RgbOrThemeParamsKey | string,
) => {
  return rgbOrThemeKeyToRgb(a) === rgbOrThemeKeyToRgb(b);
};
const colorsObject = computed(() => {
  const { colors } = props;
  let header: RgbOrThemeParamsKey | undefined;
  let background: RgbOrThemeParamsKey | undefined;
  let bottomBar: RgbOrThemeParamsKey | undefined;
  if (typeof colors === 'object') {
    header = colors.header;
    background = colors.background;
    bottomBar = colors.bottomBar;
  } else {
    header = colors;
    background = colors;
    bottomBar = colors;
  }
  const defaultColor: KnownThemeParamsKey = 'bg_color';
  return {
    background: background || defaultColor,
    bottomBar: bottomBar || defaultColor,
    header: header || defaultColor,
  };
});

const headerColor = useComputed(miniApp.headerColor);
const bgColor = useComputed(miniApp.bgColor);
const bottomBarColor = useComputed(miniApp.bottomBarColor);

// We use post effect here as long as colors-related changes must be applied only when
// the DOM was updated. Otherwise, we will first see colors updated, but the view is not rendered
// yet.
watchPostEffect(() => {
  const { background, bottomBar, header } = colorsObject.value;
  if (!areColorsSame(headerColor.value, header)) {
    setMiniAppColor('header', header);
  }
  if (!areColorsSame(bgColor.value, background)) {
    setMiniAppColor('background', background);
  }
  if (!areColorsSame(bottomBarColor.value, bottomBar)) {
    setMiniAppColor('bottomBar', bottomBar);
  }
});
//#endregion

const insetsObject = computed(() => {
  const { insets } = props;
  return (
    insets === true
      ? ['left', 'right', 'bottom', 'top'] satisfies UseSafeAreaInsetsAttrsSide[]
      : insets === false
        ? []
        : insets
  ).reduce<{ [K in UseSafeAreaInsetsAttrsSide]?: true }>((acc, key) => {
    acc[key] = true;
    return acc;
  }, {});
});

defineExpose({ element: rootRef });
</script>

<template>
  <div
    ref="root"
    :class="[cn.root, !scrollbar && cn.rootNoScrollbar]"
    :style="{background: isRGB(colorsObject.background) ? colorsObject.background : undefined}"
  >
    <div :class="[cn.content, elasticScroll && cn.contentElastic]">
      <SafeAreaInsets v-bind="insetsObject">
        <slot />
      </SafeAreaInsets>
      <slot name="footer"/>
    </div>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    height: 100vh;
    width: 100vw;
    overflow: hidden auto;
  }

  .rootNoScrollbar::-webkit-scrollbar {
    display: none;
  }

  .content {
    display: grid;
    grid-template-rows: 1fr auto;
    grid-template-columns: 100vw;
    height: 100%;
  }

  .contentElastic {
    height: calc(100% + 1px);
  }
}
</style>
