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
ui-kit нельзя настроить пропом, классом или глобальной переменной темы.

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

### Ошибка мутации

Пользователь должен узнать, что действие не удалось: `onError` показывает тост с текстом из i18n
компонента, одной вибрации недостаточно.
```ts
onError(error) {
  hapticNotificationOccurred('error');
  toastsStore.show({ text: t('errorToast'), type: 'error' });
  console.error(error);
},
```

### Изменение данных, которые показывают другие страницы

**Страница не трогает query других страниц**: не вызывает их `use<Name>PageQueryMeta` ради
`setData`/`invalidate`/`getData` и не обращается к их ключам через `useQueryCache()`. Мутация не
знает, кто ещё показывает изменённые данные, и не должна знать. Иначе каждая новая страница с
этими данными требует правки всех мутаций, а забытая страница молча показывает старое.

Вместо этого действует событийная модель (слой `api`, `app/utils/queryEvents.ts`):

1. Событие описывается в интерфейсе `QueryEvents`: имя — что изменилось (`appUpdated`), payload —
   новые значения.
2. Мутация после успеха испускает событие:
   ```ts
   const emitQueryEvent = useEmitQueryEvent();
   // onSuccess:
   emitQueryEvent('appUpdated', { appId, privacy, title });
   ```
3. Каждый query, который показывает эти данные, в том числе query самой страницы, решает в своих
   опциях, как реагировать: обновить данные из payload (`query.setData`) или перезапросить
   (`query.invalidate()`):
   ```ts
   defineQueryOptions((appId: number) => withQueryEvents({ key, query }, {
     appUpdated(event, query) {
       if (event.appId === appId) {
         query.setData(data => data && { ...data, title: event.title });
       }
     },
   }));
   ```

Событие получают все query в кэше, а не только смонтированные, поэтому обработчик сверяет
идентификаторы из payload со своими параметрами. Новый query, который показывает изменяемые
где-то ещё данные, сразу объявляет обработчик; если подходящего события нет, его заводят вместе с
мутацией. Данные, которые не показывает никто, кроме самой страницы, она обновляет напрямую через
свой `setData`.
