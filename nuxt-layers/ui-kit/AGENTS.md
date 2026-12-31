# ui-kit

Слой с компонентами в стиле iOS и Android, на нём оба приложения. Общие правила для кода
и стилей — в корневом AGENTS.md, здесь — дополнения к ним.

Основа — ui-kit приложения `web-app` проекта Mira (`apps/web-app/layers/ui-kit`), адаптированный
под Telegram. `VSwitch`, `VRadio`, `PageRoot` и переходы страниц взяты из
`apps/mini-app` того же проекта. Переносится только то,
что нужно админке и лаунчеру.

## Устройство

- **Один компонент на все платформы.** Не заводи пары вроде `ButtonIos` и `ButtonAndroid`:
  платформу различают стили — `platform.apple` (iOS, iPadOS, macOS) и `platform.common`
  (остальные).
- **Тёмная тема — атрибут `data-theme="dark"` на `<html>`**, его ставит приложение (в админке —
  `AppInitializer`, в лаунчере — `prerender.ts` и плагин `init`). В стилях — миксин `theme.dark`.
- Компоненты разложены по фичам: `app/<фича>/components`, без фичи — `app/components`. Новую папку
  добавь в `components` и, если нужно, в `imports` в `nuxt.config.ts`.
- **Своё импортируй явно**, через `~ui-kit/…`: и компоненты, и composables, и утилиты. Приложение
  может зарегистрировать одноимённый компонент, и auto-import подставил бы чужой. Auto-imports Vue
  и Nuxt использовать можно.
- **Анимация включения — `useToggleAnimation`.** Конечные состояния держат стили, а анимация
  проигрывается только между ними: без `fill` она не перебивает классы. Кадры задаются для
  включения, выключение проигрывает их назад.
- Слой не зависит от i18n: тексты приходят пропсами (`label` у `ListItemBodyRightClear`).

## Платформа

- **Платформу определяет только user agent.** `tgWebAppPlatform` для этого не используется: полный
  список его значений неизвестен, а Telegram Desktop на всех системах называет себя одинаково. Поле
  годится, только чтобы обойти ошибку конкретного клиента Telegram.
- **Результат — атрибут `data-platform` на `<html>`** (`apple` или `common`). Его ставит inline-скрипт
  из `nuxt.config.ts` до первой отрисовки. Приложение его не переписывает.
- **Разметка от платформы не зависит.** Страницы пререндерятся, и user agent при этом неизвестен.
  Рендери оба варианта и прячь лишний миксином `platform.apple` или `platform.common`, как
  `LoadingIndicator`. Размеры, регистр текста и прочее — тоже стилями.
- В обработчиках событий и анимациях из JS платформу даёт `getPlatform()`. В `setup`, `computed` и
  шаблоне его не вызывай: при пререндере он упадёт.

## Нажатие и фокус

- **Отклик на нажатие — через `usePressed`**, а не `:active` и не `useMousePressed`: в iOS Safari
  `:active` срабатывает с задержкой. Состояние снимается при прокрутке, а нажатие на вложенный
  элемент управления не считается нажатием на внешний. Волна на Android — `useRipples`, он
  построен на том же composable.
- **Скрытый `input` прячется через `a11y.visuallyHidden`**, а не `v-show`/`display: none`: иначе
  он недоступен с клавиатуры и для скринридера. Обводку рисует корень:
  `&:has(:focus-visible) { @include a11y.focusRing(2px); }`.
- **Переключатель внутри кликабельной строки получает `inert`**, иначе клик обработают оба (см.
  «Списки»).

## Стили

- **У корня компонента всегда есть класс `cn.root`**, и все стили корня описываются в нём, даже
  если их меньше 4. Внутренние элементы подчиняются общему правилу: простые стили — утилитами,
  остальное — классом модуля.
- **Модификатор по значению пропа — через явную карту** в `<script>`, а не склейкой имени
  класса из строки:
  ```ts
  const cn = useCssModule('cn');

  const variantClasses: Record<'regular' | 'small', string | undefined> = {
    regular: cn.rootRegular,
    small: cn.rootSmall,
  };
  ```
  Так каждый класс находится поиском, а новое значение пропа TypeScript не даст забыть.
- **Не обращайся к классам другого компонента:** они локальны для его модуля, а в production
  это хэш. Родитель меняет вид дочернего компонента классом через `class` (он ложится на корень
  дочернего) или пропом, но не CSS-переменной дочернего (см. «Стили компонентов» в корневом
  AGENTS.md). Нужна новая настройка — добавь проп, как `color` у `ListItemButton`.
- **Классы, которые ставит TS-код** (composable, хелпер перехода), живут в `*.module.scss`
  рядом с ним и импортируются как модуль (см. `useTypo`).
- `@keyframes` в модуле тоже локальны, поэтому имена у них короткие: `spin`, `shimmer`.

### Подслои каскада

Компоненты, поверх которых построены другие, лежат в подслоях: `components.button-base`,
`components.typography` и так далее. Правила прямо в `components` сильнее любого подслоя, поэтому
обёртка всегда перебивает основу, в каком бы порядке ни загрузились стили. Список и порядок подслоёв объявлены inline-стилем в `app.head` в `nuxt.config.ts`; там же
порядок `theme, base, components, utilities`. Не убирай это объявление: в dev стили компонента
могут попасть в документ раньше Tailwind. Новый базовый компонент — новый подслой в этом списке.

## Цвета

Токены перечислены в `app/utils/isKnownColorToken.ts`, их значения — в `app/assets/css/colors.css`,
а для утилит Tailwind они зарегистрированы в `app/assets/css/tailwind-theme.css`; меняй все три
файла вместе. Токен `hint` — это переменная `--hint-color` и утилиты `text-hint`, `bg-hint`. Имена те же, что в админке,
поэтому её значения на `:root` перекрывают значения слоя. Цветовые пропсы — `AnyColor`
(`~ui-kit/types`), в CSS их переводит `anyColorToCssColor()`.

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

## Тосты

`useToastsStore().show({ text, type })` показывает тост (`type` — `error` или `success`), новый
заменяет текущий. Выводит их один `ToastHost` в `app.vue` приложения.

## Списки

Строка — `ListItem`, внутри него один из трёх: `ListItemButton` (действие), `ListItemLink` (переход)
или `ListItemStatic` (не нажимается). Цвет всей строки задаёт проп `color`:
`<ListItemButton color="destructive-text">`.

Если переключается вся строка списка, `VSwitch` или `VRadio` внутри неё только показывает состояние:
добавь ему `inert`, а строке — `role`, `aria-checked` и обработчик. Вибрацию тогда тоже вызывает
обработчик строки: `inert`-элемент событий не получает.
```vue
<ListItemButton role="switch" :aria-checked="checked" @click="toggle">
  …<VSwitch :checked inert/>
</ListItemButton>
```

## Появление и исчезновение

| Компонент | Когда |
|---|---|
| `ListItemTransition` | одна строка списка с `v-if` |
| `ListItemTransitionGroup` | строки списка с `v-for` |
| `CollapseTransition` | блок сворачивается по высоте: предупреждение, секция, правила |
| `ScaleTransition` | содержимое заменяется или проявляется на месте |
| `ButtonIconTransition` | иконка или индикатор загрузки в кнопке |
| `PageBottomBarTransition` | нижняя панель страницы |
