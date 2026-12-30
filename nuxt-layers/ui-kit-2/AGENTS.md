# ui-kit-2

Новое поколение ui-kit. `apps/launcher` уже на нём, `apps/admin` переедет позже, после чего старый
`nuxt-layers/ui-kit` будет удалён. Общие правила для
кода и стилей — в корневом AGENTS.md, правила раздела «Стили» из `nuxt-layers/ui-kit/AGENTS.md`
действуют и здесь; ниже — отличия.

Основа — ui-kit приложения `web-app` проекта Mira (`apps/web-app/layers/ui-kit`), адаптированный
под Telegram. `VSwitch`, `VRadio`, `PageRoot` и переходы страниц взяты из
`apps/mini-app` того же проекта. Переносится только то,
что нужно админке и лаунчеру.

## Устройство

- **Один компонент на все платформы.** Вместо пар `ButtonIos`/`ButtonAndroid` и обёрток `Auto*` —
  один `VButton`. Платформу различают стили: `platform.apple` (iOS, iPadOS, macOS) и
  `platform.common` (остальные).
- **Платформа — атрибут `data-platform` на `<html>`.** Его ставит inline-скрипт из `nuxt.config.ts`
  до первой отрисовки. Приложение может его переписать. При пререндере платформа неизвестна,
  поэтому не выбирай по ней разметку: рендери оба варианта и прячь лишний миксином, как
  `LoadingIndicator`. В обработчиках событий платформу даёт `getPlatform()`.
- **Тёмная тема — атрибут `data-theme="dark"` на `<html>`**, его ставит приложение (в админке —
  `AppInitializer`, в лаунчере — `prerender.ts` и плагин `init`). В стилях — миксин `theme.dark`.
- Компоненты разложены по фичам: `app/<фича>/components`, без фичи — `app/components`. Новую папку
  добавь в `components` и, если нужно, в `imports` в `nuxt.config.ts`.
- **Своё импортируй явно**, через `~ui-kit-2/…`: и компоненты, и composables, и утилиты. Часть имён
  совпадает со старым ui-kit и компонентами приложений (`ShimmerBox`, `PagePaddings`,
  `useToastsStore`…), и auto-import подставил бы чужие. Auto-imports Vue и Nuxt использовать можно.
- **Анимация включения — `useToggleAnimation`.** Конечные состояния держат стили, а анимация
  проигрывается только между ними: без `fill` она не перебивает классы. Кадры задаются для
  включения, выключение проигрывает их назад.
- Слой не зависит от i18n: тексты приходят пропсами (`label` у `ListItemBodyRightClear`).

## Цвета

Токены перечислены в `app/utils/isKnownColorToken.ts`, их значения — в `app/assets/css/colors.css`;
меняй оба файла вместе. Токен `hint` — это переменная `--hint-color`. Имена те же, что в админке,
поэтому её значения на `:root` перекрывают значения слоя. Цветовые пропсы — `AnyColor`
(`~ui-kit-2/types`), в CSS их переводит `anyColorToCssColor()`.

## Страницы и переходы

`PageTransition` оборачивает страницу в `app.vue`, над ним нужен `NavigationStateProvider` из
`@workspace/navigation`:
```vue
<NavigationStateProvider>
  <NuxtPage v-slot="{ Component, route }" page-key="static">
    <PageTransition>
      <component :is="Component" :key="route.path"/>
    </PageTransition>
  </NuxtPage>
</NavigationStateProvider>
```

- `page-key="static"` не даёт `NuxtPage` пересоздать сам `PageTransition`, а переход запускает
  `key` страницы. Проп `transition` у `NuxtPage` не используется.
- **Корень страницы — `PageRoot`.** Прокручивается он, а не документ, поэтому во время перехода
  страницы не теряют прокрутку. При возврате назад он восстанавливает её по имени маршрута.
- **Нижнюю панель показывай после входа страницы**, иначе две анимации накладываются:
  ```vue
  <template #bottomBar>
    <PageBottomBarTransition>
      <PageBottomBar v-if="isPageEntered">…</PageBottomBar>
    </PageBottomBarTransition>
  </template>
  ```
  `isPageEntered` даёт `useIsCurrentPageEntered()`, вызванный в `setup` страницы. При уходе страницы
  панель уезжает вниз сама.
- **Переход без анимации** (например, между вкладками) — `useWithoutPageTransition()`. Возврат с
  такой страницы тоже без анимации.
- **Страница, на которой приложение может открыться**, передаёт `PageRoot` обработчик `@back` с
  `useNavigateBack()`: возвращаться в истории некуда, и нужен запасной маршрут. Он проигрывается как
  возврат назад.

## Подключение к приложению

1. Добавь `@workspace-layers/ui-kit-2` в зависимости и в `extends` **после** `ui-kit`: тогда при
   совпадении имён auto-import даёт старый компонент, и существующие страницы не меняются.
2. Одноимённый новый компонент на переезжающей странице импортируй явно из `~ui-kit-2/…`.
3. `ToastHost` в приложении один: у `useToastsStore` обоих слоёв общее состояние.

| Было | Стало |
|---|---|
| `AutoButton` | `VButton`; `glass` → `glass="apple"` |
| `ButtonLoadingIndicator` | слот `icon` у `VButton`: `ButtonIconTransition` с `collapse` и `LoadingIndicator` |
| `AutoTypography`, `VTypography` | `VTypo` |
| `AutoList`, `AutoSection*`, `AutoRoundedPanel` | `VList`, `VSection`/`SectionHeader`/`SectionFooter`, `RoundedPanel` |
| `AutoListItem` | `ListItem` с `ListItemButton`, `ListItemLink` или `ListItemStatic` внутри |
| `variant` у `AutoListItem` | класс с цветом: `class="text-(--destructive-text-color)"` |
| `BottomBar` + `BottomBarInner` | `PageBottomBar` |
| `BottomBarTransition` | `PageBottomBarTransition` |
| `PageRoot`, слот `footer` | `PageRoot`, слот `bottomBar` |
| `UsePageTransition` | `PageTransition` |
| `useIsPageEntered(name)` | `useIsCurrentPageEntered()` |
| `ProgressiveImage*` | `VImage` |
| `AutoSwitch` | `VSwitch` |
| `RadioAndroid`, `RadioIos` | `VRadio`; радио одной группы задай общий `name` |

Если переключается вся строка списка, `VSwitch` или `VRadio` внутри неё только показывает состояние:
добавь ему `inert`, а строке — `role`, `aria-checked` и обработчик. Вибрацию тогда тоже вызывает
обработчик строки: `inert`-элемент событий не получает.
```vue
<ListItemButton role="switch" :aria-checked="checked" @click="toggle">
  …<VSwitch :checked inert/>
</ListItemButton>
```

Пока нет замены: `ListItemTransition`.
