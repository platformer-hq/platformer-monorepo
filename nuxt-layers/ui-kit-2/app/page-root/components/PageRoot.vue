<script setup lang="ts">
import {
  backButton,
  isRGB,
  miniApp,
  themeParams,
  useComputed,
  type RGB,
} from '@tma.js/sdk-vue';
import { useScroll } from '@vueuse/core';
import { useNavigationDirection } from '@workspace/navigation';
import { setMiniAppColor, type KnownThemeParamsKey } from '@workspace/tma';

import { anyColorToCssColor } from '~ui-kit-2/utils/anyColorToCssColor';

import { useScrollStatesStore } from '../_useScrollStatesStore';

type UnderscoresToDashes<T extends string> = T extends `${infer A}_${infer B}`
  ? `${A}-${UnderscoresToDashes<B>}`
  : T;

/**
 * Color tokens of the Telegram theme: `secondary-bg` is its `secondary_bg_color`.
 */
export type PageRootThemeColor = KnownThemeParamsKey extends infer K
  ? K extends `${infer Name}_color` ? UnderscoresToDashes<Name> : never
  : never;
export type PageRootColor = RGB | PageRootThemeColor;
export type PageRootInsetsSide = 'top' | 'right' | 'bottom' | 'left';

export interface PageRootProps {
  /**
   * Should the back button be displayed.
   * @default true
   */
  back?: boolean;
  /**
   * Colors of the mini app UI: the header, the page background and the bottom bar of Telegram.
   * The ones missing in the object are set to the default value.
   * @default 'bg'
   */
  colors?: PageRootColor | {
    header?: PageRootColor;
    background?: PageRootColor;
    bottomBar?: PageRootColor;
  };
  /**
   * Safe area insets applied to the content as paddings:
   * - `true` to apply all insets
   * - `false` to disable all insets
   * - array to apply specific insets
   * @default true
   */
  insets?: boolean | PageRootInsetsSide[];
  /**
   * Should the scrollbar be visible.
   */
  scrollbar?: boolean;
  /**
   * Where the page is scrolled when it appears:
   * - `true` to the top
   * - `false` to leave it as is
   * - `default` to where it was left when navigating back, and to the top otherwise
   * @default 'default'
   */
  scrollToTop?: boolean | 'default';
  /**
   * Handles the back button instead of going back in history. A page the app can be opened on
   * needs it, as there is nothing to go back to (see `useNavigateBack`).
   */
  onBack?(): void;
}

/**
 * Root of a page: takes the whole screen and scrolls the page inside. It also controls what
 * belongs to Telegram: the back button and the colors around the page.
 */
const props = withDefaults(defineProps<PageRootProps>(), {
  back: true,
  insets: true,
  scrollToTop: 'default',
});
defineSlots<{
  default(): unknown;
  /**
   * PageBottomBar, to stay at the bottom of the screen even if the page is short.
   */
  bottomBar(): unknown;
}>();

const cn = useCssModule('cn');
const root = useTemplateRef('root');
const router = useRouter();

//#region Back button.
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
      if (props.onBack) {
        props.onBack();
      } else {
        router.back();
      }
    }),
  );
});
//#endregion

//#region Colors.
const resolvedColors = computed(() => {
  const { colors } = props;
  const { background, bottomBar, header } = typeof colors === 'object'
    ? colors
    : { background: colors, bottomBar: colors, header: colors };
  return {
    background: background || 'bg',
    bottomBar: bottomBar || 'bg',
    header: header || 'bg',
  };
});

const toSdkColor = (color: PageRootColor): RGB | KnownThemeParamsKey => (
  isRGB(color) ? color : `${color.replaceAll('-', '_')}_color` as KnownThemeParamsKey
);
const toRgb = (color: string): RGB | undefined => (
  isRGB(color) ? color : themeParams.state()[color]
);

const currentColors = {
  background: useComputed(miniApp.bgColor),
  bottomBar: useComputed(miniApp.bottomBarColor),
  header: useComputed(miniApp.headerColor),
};

// A post effect, so the colors around the page change along with it, not before it's rendered.
watchPostEffect(() => {
  for (const element of ['header', 'background', 'bottomBar'] as const) {
    const color = toSdkColor(resolvedColors.value[element]);
    if (toRgb(currentColors[element].value) !== toRgb(color)) {
      setMiniAppColor(element, color);
    }
  }
});
//#endregion

//#region Scroll.
// Taken once: a page belongs to a single route.
const routeName = useRoute().name;
const navigationDirection = useNavigationDirection();
const scrollStatesStore = useScrollStatesStore();

const { y: scrollTop } = useScroll(root);
watch(scrollTop, value => {
  if (routeName) {
    scrollStatesStore.set(routeName, value);
  }
});

onMounted(() => {
  const { scrollToTop } = props;
  const direction = navigationDirection.value;
  if (scrollToTop === true || (scrollToTop === 'default' && direction === 'forward')) {
    scrollTop.value = 0;
  } else if (scrollToTop === 'default' && direction === 'backward' && routeName) {
    scrollTop.value = scrollStatesStore.get(routeName) || 0;
  }
});
//#endregion

const insetClasses: Record<PageRootInsetsSide, string | undefined> = {
  bottom: cn.insetBottom,
  left: cn.insetLeft,
  right: cn.insetRight,
  top: cn.insetTop,
};
const insetSides = computed<PageRootInsetsSide[]>(() => {
  const { insets } = props;
  if (typeof insets === 'boolean') {
    return insets ? ['top', 'right', 'bottom', 'left'] : [];
  }
  return insets;
});

defineExpose({ element: root, scrollTop });
</script>

<template>
  <div
    ref="root"
    :class="[cn.root, !scrollbar && cn.rootNoScrollbar]"
    :style="{ '--page-root-background': anyColorToCssColor(resolvedColors.background) }"
  >
    <div :class="cn.layout">
      <div :class="insetSides.map(side => insetClasses[side])">
        <slot/>
      </div>
      <slot name="bottomBar"/>
    </div>
  </div>
</template>

<style lang="scss" module="cn">
@layer components {
  .root {
    width: 100vw;
    height: 100vh;
    overflow: hidden auto;
    background: var(--page-root-background);
  }

  .rootNoScrollbar {
    @include mixins.hideScrollbar;
  }

  .layout {
    display: grid;
    grid-template-rows: 1fr auto;

    // Not `100vw`: that includes the root's vertical scrollbar where it takes up space (Windows),
    // making the column wider than the root.
    grid-template-columns: minmax(0, 1fr);
    height: 100%;

    // Keeps anything wider than the page out of the root's scrollable area, so `scrollIntoView`
    // can't shift the page sideways. Here rather than on the root: next to `overflow-y: auto`,
    // `clip` would compute to `hidden`, which still scrolls programmatically.
    overflow-x: clip;

    // Always scrollable, so even a short page bounces like native ones.
    @include platform.apple {
      height: calc(100% + 1px);
    }
  }

  .insetTop {
    padding-top: insets.$top;
  }

  .insetRight {
    padding-right: insets.$right;
  }

  .insetBottom {
    padding-bottom: insets.$bottom;
  }

  .insetLeft {
    padding-left: insets.$left;
  }
}
</style>
