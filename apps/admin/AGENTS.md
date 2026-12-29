# admin

Панель управления Platformer: Nuxt-приложение, которое открывается как Telegram Mini App. Общие
для репозитория правила — в корневом AGENTS.md.

## Команды

Запускаются из корня репозитория.

| | |
|---|---|
| `pnpm admin:dev` | dev-сервер на порту 5174 (тот же порт у лаунчера, одновременно не запустить) |
| `pnpm admin:dev:https` | то же по HTTPS, нужны `cert.pem` и `key.pem` в `apps/admin` |
| `pnpm --filter @workspace/admin lint` / `lint:fix` | ESLint и Stylelint (и автоисправление) |
| `pnpm --filter @workspace/admin typecheck` | проверка типов |
| `pnpm admin:build` | проверка типов и статическая сборка |

В dev запросы к `/api/gql` проксируются на `API_PROXY_BASE_URL` (см. `.env.example`).

## Платформы

Интерфейс выглядит по-разному на iOS и Android. Слой `auto-components` выбирает реализацию из
ui-kit: в страницах используй `AutoButton`, `AutoList`, `AutoTypography` и так далее, а не
`ButtonIos`/`ButtonAndroid` напрямую. Текущую платформу даёт `useTmaPlatform()`.

## Подмена компонентов ui-kit

`app/components` зарегистрирована с приоритетом 100, поэтому `PageRoot` и `ShimmerBox` оттуда
намеренно заменяют одноимённые компоненты ui-kit. Новую подмену делай, только если компонент
ui-kit нельзя настроить пропом, классом или CSS-переменной.

## Цвета

- Переменные приложения — в `app/assets/project-specific-vars.scss`, переменные ui-kit
  переопределяются в `app/assets/vue-kit-vars.scss`.
- Цвет из темы Telegram в шаблоне — `ColorBox`, `colorReference()` или утилита с переменной:
  `text-(--subtitle-text-color)`.

## Страницы

Все страницы живут в слое `pages`, по директории на страницу в `layers/pages/app/components`.
Правила (регистрация, nav params, навигация, preload) — в `layers/pages/AGENTS.md`.

Эти правила действуют везде, а не только внутри слоя `pages`:

- **Навигация — через `navigateTo<Name>Page(options, navOptions?)`** (или `useNavigateTo<Name>Page`,
  если он есть), в том числе replace: `navigateToHomePage({ replace: true })`. Не вызывай
  `navigateTo`/`router.push`/`router.replace` для страницы напрямую. Возврат — `router.back()`.
- **Ссылки — через `create<Name>PageNavParams()`.** Никогда не используй `PageNames` в шаблоне и
  не пиши route location руками.
- **Preload — через `preload<Name>Page()`.**

## Данные

Запросы страницы лежат рядом с ней в `operations.gql`, `operations.ts` генерируется
(`pnpm gql:codegen`). Ключи и работа с кэшем — в composable `use<Name>PageQueryMeta` страницы.
