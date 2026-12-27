# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками назв сериалів. Дані бери з  TVmaze. Документація API: https://api.tvmaze.com . Стек: react, стилізуй на свій вибір. Готово, коли на сторінці відображається 24 картки серіалу, в кожній картці відображається фото серіалу, назва, рік випуску та рейтинг. Картки відображаються за рейтингом від більшого до меншого.  Поки картки завантажуються відображається індикатор завантаження. Якщо відповідь від сайту не отримана - відображається повідомлення про помилку відповідного змісту, зрозумілого для кінцевого споживача. Готово коли на сторінці відображається 24 картки, розташовані в чотири стовпчики, шість рядків, а під ними розташована кнопка "Більше".  Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх. Перед планом спитай мене про все, що незрозуміло. Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan. У Prompt встав цей промпт без змін. У Plan changes перелічи українською, що я просив змінити в плані, або напиши None. У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: TV show catalog page (Feature 1)

##### Context
The user wants a React page that shows a catalog of TV show cards with data from the TVmaze API.
The project folder `/Users/tykhovlis/tvmaze-test` now holds only `NOTES.md` and one commit.
Done means:
- The page shows 24 cards in 4 columns and 6 rows, sorted by rating from high to low.
- Each card shows the image, the name, the premiere year and the rating.
- A loading indicator is visible while the data loads.
- If the site does not respond, the page shows a clear error message.
- A "Більше" button is below the grid.

User answers:
- "Більше" adds the next 24 cards in the same order. The button disappears when there are no more cards.
- Data: one request, `GET https://api.tvmaze.com/shows?page=0`, sorted on the client. On 2026-12-13 it returned 240 shows: 4 without a rating, all with an image and a premiere date.
- Stack: Vite + React + TypeScript + Tailwind CSS.
- The stray files `git` and `git.pub` (an SSH key pair) in the project folder: the user removes them. I do not touch them and I do not stage them.

##### Steps
0. First: add to `NOTES.md` the section `## Feature 1` with:
   - `### Prompt`: the user's prompt, unchanged.
   - `### Plan changes`: in Ukrainian, what the user asked to change in the plan, or `None`.
   - `### Plan`: this approved plan, unchanged, with every heading three levels lower (`#` → `####`, `##` → `#####`).
1. Scaffold: run `npm create vite@latest` with the `react-ts` template in the scratchpad, then copy the files into the project. Reason: running it in the non-empty folder asks to overwrite, which could delete `NOTES.md`. Remove the demo content (counter, logos).
2. Dependencies (beyond the Vite template):
   - `tailwindcss` and `@tailwindcss/vite` (v4): the stack the user chose.
   - Dev: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`: tests for sorting, loading, error and "Більше".
3. Code (`src/`):
   - `api/tvmaze.ts`: `fetchShows()` makes the request with a 10 s timeout (`AbortController`). It throws on a network error, a timeout or a non-OK status. It maps each show to `{ id, name, year, rating, imageUrl }`.
   - `lib/sortByRating.ts`: sorts by rating, highest first. Shows without a rating go last.
   - `hooks/useShows.ts`: state `loading | error | success`.
   - `components/ShowCard.tsx`: image (`image.medium`, `loading="lazy"`, alt = name), name, year, rating (★ 8.9; "—" if there is none). If a show has no image, the card shows a grey placeholder.
   - `components/ShowGrid.tsx`: `grid-cols-4` on screens ≥1024 px, fewer columns on narrower screens.
   - `components/Loader.tsx`: a spinner with the text "Завантаження…" and `role="status"`.
   - `components/ErrorMessage.tsx`: "Не вдалося завантажити серіали. Перевірте підключення до інтернету та оновіть сторінку." with `role="alert"`.
   - `App.tsx`: the heading "Каталог серіалів", then the loader, the error or the grid. `visibleCount` starts at 24 and grows by 24 on each "Більше" click.
4. UI text is in Ukrainian.
5. Tests (`*.test.ts(x)`): `sortByRating` (order, missing rating); `App` with mocked `fetch`: loader first, then 24 cards in order; an error message after a rejected fetch; "Більше" → 48 cards; the button is hidden at the end.
6. No commit. The user asks for one when they are ready.

##### Decisions
- Fewer columns on narrow screens (2 on mobile, 3 on tablet). The 4 × 6 grid is guaranteed at widths ≥1024 px.
- A request that hangs longer than 10 s counts as "no response" and shows the error.
- Year = the year from `premiered`.

##### Verification
- `npm run build`, `npx tsc --noEmit`, `npm run lint`, `npx vitest run`.
- Browser (Claude in Chrome): start `npm run dev`, open it at 1280 px width.
  - Count the cards (24), and check that they are in 4 columns × 6 rows (via `getBoundingClientRect`).
  - Check that each card has an image, a name, a year and a rating, and that the ratings do not increase.
  - Check that "Більше" is below the grid; click it → 48 cards.
  - Check that the loader appears (on reload or with network throttling).
  - Read the console errors and report them.
  - The error state is checked by tests. In the browser I try blocking `api.tvmaze.com`; if I cannot, I say so.
- The report says what I checked, what I saw and what I did not check.

### Code review

- Знахідка 1 (important), `src/api/tvmaze.ts:35`: `AbortSignal.any` і `AbortSignal.timeout` відсутні в старіших браузерах (наприклад, Safari 16.4–17.3), які підтримує стандартна збірка Vite 8. Там виклик кидає `TypeError` ще до `fetch`, і сторінка показує повідомлення про помилку, хоча TVmaze доступний. Рішення: виправити, як я запропонував: звичайний `AbortController` + `setTimeout` на 10 с, очищення таймера в `finally`, тест на таймаут.

### After review

- Виправити знахідку з `src/api/tvmaze.ts` так, як я запропонував. Зроблено: `fetchShows` тепер використовує `AbortController` і `setTimeout`. Додано `src/api/tvmaze.test.ts` з 4 тестами (браузер без `AbortSignal.any`/`AbortSignal.timeout`, таймаут 10 с, немає таймауту до 10 с, скасування запиту).

### Browser check

Перевірку в браузері (Chrome, `http://localhost:5173`, вікно шириною 1920 px) я зробив до виправлення після рев'ю. Після виправлення в браузері не перевіряв.

- Відкрив сторінку і через 2 с порахував картки скриптом: 24 картки, 4 стовпчики, 6 рядків.
- Скриптом перевірив вміст карток: у кожній є фото, назва, рік із 4 цифр і рейтинг; рейтинги не зростають (перша — Breaking Bad, 2008, ★ 9.2; остання — The Newsroom, 2012, ★ 8.4).
- Скриптом перевірив положення кнопки «Більше»: вона під сіткою.
- Зробив знімок екрана: видно заголовок «Каталог серіалів» і перші ряди карток з постерами, назвами, роками і рейтингами.
- Натиснув «Більше» скриптом (`click()`), а не мишею: стало 48 карток.
- Натискав «Більше» скриптом далі, доки кнопка не зникла: усього 9 натискань, 240 карток, кнопки немає, останні 4 картки з «★ —».
- Підмінив `fetch` на запит без відповіді і заново запустив застосунок без перезавантаження сторінки: видно спінер і текст «Завантаження…», карток 0; зробив знімок екрана.
- Підмінив `fetch` на запит, що падає, і заново запустив застосунок без перезавантаження сторінки: видно повідомлення «Не вдалося завантажити серіали. Перевірте підключення до інтернету та оновіть сторінку.», карток 0; зробив знімок екрана.
- Прочитав консоль: помилок немає; є лише повідомлення Vite і підказка про React DevTools.

## Feature 2

### Prompt

Продовжуємо роботу над проектом. Додай над каталогом поле пошуку за назвою серіалу. Якщо пошук іде через API, використай наявну функцію запиту з https://www.tvmaze.com/api#show-search. Коли нічого не знайдено, сторінка показує повідомлення про це. Готово, коли сторінка показує тільки ті серіали, в назві яких є запит з поля пошуку. Якщо по запиту в полі пошуку результатів немає - сторінка відоражає відповідне повідомлення. Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх. Перед планом спитай мене про все, що незрозуміло. Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan. У Prompt встав цей промпт без змін. У Plan changes перелічи українською, що я просив змінити в плані, або напиши None. У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Search shows by name (Feature 2)

##### Context
The catalog page (Feature 1) shows 240 TVmaze shows sorted by rating, 24 at a time.
The user wants a search field above the catalog that finds shows by name.
Done means:
- The page shows only shows whose name contains the query from the search field.
- If nothing is found, the page shows a message about it.

User answers:
- Source: the TVmaze API `GET https://api.tvmaze.com/search/shows?q=…` (https://www.tvmaze.com/api#show-search). The API search is fuzzy and returns at most 10 results, so the results are also filtered on the client by "name contains the query".
- Trigger: while typing, with a 300 ms debounce.
- Rules: case-insensitive; spaces at the ends are ignored; an empty field shows the full catalog; results keep the sort by rating; after the query changes, the page shows the first 24 cards again; the empty-result text is «За запитом «…» нічого не знайдено.»

Note: the code has no search function yet. I add `searchShows` next to `fetchShows` and reuse its request logic (10 s timeout, abort, error on non-OK status).

##### Steps
0. First: add to `NOTES.md` the section `## Feature 2` with:
   - `### Prompt`: the user's prompt, unchanged.
   - `### Plan changes`: in Ukrainian, what the user asked to change in the plan, or `None`.
   - `### Plan`: this approved plan, unchanged, with every heading three levels lower (`#` → `####`, `##` → `#####`).
1. `src/api/tvmaze.ts`:
   - Move the body of `fetchShows` (timeout, abort, status check, `json()`) into a private `fetchJson<T>(url, signal)`. `fetchShows` calls it; its behavior does not change.
   - Add `SEARCH_URL = 'https://api.tvmaze.com/search/shows'` and `searchShows(query, signal)`: requests `?q=${encodeURIComponent(query)}`, maps `[{ score, show }]` with `toShow`, then keeps only shows that pass `nameMatches`.
2. `src/lib/nameMatches.ts`: `nameMatches(name, query)` → `name.toLowerCase().includes(query.trim().toLowerCase())`.
3. `src/hooks/useShowSearch.ts`: takes the query. Trimmed query empty → `{ status: 'idle' }`. Otherwise waits 300 ms, then calls `searchShows`; states `loading | error | success` (results sorted with `sortByRating`). A new query cancels the timer and aborts the previous request.
4. `src/components/SearchBox.tsx`: `<input type="search">` with a visible label «Пошук за назвою», placeholder «Наприклад, Breaking Bad», same dark style as the page.
5. `src/components/ErrorMessage.tsx`: add an optional `message` prop; the default stays the current catalog text.
6. `src/App.tsx`:
   - `query` state; `SearchBox` between the heading and the catalog.
   - On change: set `query` and reset `visibleCount` to 24.
   - Empty query → the current catalog (unchanged).
   - Non-empty query → search state: `Loader`; `ErrorMessage` with «Не вдалося виконати пошук. Перевірте підключення до інтернету та спробуйте ще раз.»; results in `ShowGrid` with the same "Більше" logic; no results → «За запитом «{trimmed query}» нічого не знайдено.»
   - The field is visible in every state, also while the catalog loads or fails.
7. UI text is in Ukrainian.
8. Tests:
   - `src/lib/nameMatches.test.ts`: case, spaces at the ends, no match.
   - `src/api/tvmaze.test.ts`: `searchShows` builds the encoded URL, maps results, drops fuzzy results whose name does not contain the query; existing `fetchShows` tests still pass.
   - `src/App.test.tsx`: typing a query → only matching cards, sorted by rating; no results → the message; search request fails → the search error; clearing the field → the catalog of 24 cards again; the search field is present. The `fetch` mock answers by URL (catalog vs search).
9. No commit. The user asks for one when they are ready.

##### Decisions
- The search shows at most 10 results (TVmaze limit), so "Більше" never appears in search results in practice. The logic stays the same for consistency.
- While a search request is in flight, the page shows the loader instead of the old results.
- A search request that hangs longer than 10 s counts as an error (same as the catalog).
- Typing during the 300 ms debounce shows the loader at once, so the old catalog does not flash as "results".

##### Verification
- `npm run build`, `npm run lint`, `npx vitest run`.
- Browser (Claude in Chrome): `npm run dev`, open at 1280 px width.
  - Check that the search field is above the catalog.
  - Type `breaking` → every card name contains "breaking" (case-insensitive, checked by script); ratings do not increase; screenshot.
  - Type `  GIRLS ` → the same check.
  - Type a nonsense query (e.g. `qzxjvw`) → the message «За запитом «qzxjvw» нічого не знайдено.»; screenshot.
  - Clear the field → 24 catalog cards and "Більше" again.
  - Check in network requests that `search/shows?q=…` is called, and not on every key (debounce).
  - Read the console errors and report them.
  - The search error state is checked by tests; in the browser I try replacing `fetch` with a failing one; if I cannot, I say so.
- The report says what I checked, what I saw and what I did not check.

### Code review

- Знахідка 1 (important), `src/hooks/useShowSearch.ts:37`: після помилки пошуку повторити його неочевидно, хоча повідомлення радить «спробуйте ще раз». Новий запит іде лише тоді, коли змінюється запит без пробілів на краях, тому пробіл у кінці або Enter залишають помилку. Уточнення після перевірки: якщо стерти й знову ввести літеру, пошук повторюється. Рішення: додати кнопку «Спробувати ще раз» з тестом.

### After review

- Додати кнопку «Спробувати ще раз» з тестом. Зроблено: у `useShowSearch` додано лічильник спроб, стан `error` має функцію `retry`. `ErrorMessage` отримав параметр `onRetry`, кнопка є лише в помилці пошуку. У `src/App.test.tsx` додано 2 тести: повторний пошук після помилки показує результати; у помилці каталогу кнопки немає. Без виправлення перший тест падає.

### Browser check

Перевірку в браузері (Chrome, `http://localhost:5173`, вікно шириною 1280 px) я зробив до появи кнопки «Спробувати ще раз». Кнопку в браузері не перевіряв.

- Відкрив сторінку і зробив знімок екрана: поле «Пошук за назвою» стоїть між заголовком і картками.
- Клікнув у поле, ввів з клавіатури `breaking` і зачекав 2 с: скрипт знайшов 10 карток, назва кожної містить «breaking», рейтинги не зростають (перша — Breaking Bad, ★ 9.2, останні — з «★ —»), кнопки «Більше» немає; зробив знімок екрана.
- Виділив текст (Cmd+A) і ввів `  GIRLS ` з пробілами на краях: скрипт знайшов 10 карток, назва кожної містить «girls» (перша — Gilmore Girls, ★ 8.0).
- Прочитав мережеві запити після введення `  GIRLS `: на 8 натискань клавіш був 1 запит `https://api.tvmaze.com/search/shows?q=GIRLS`, статус 200.
- Виділив текст (Cmd+A) і ввів `qzxjvw`: на знімку екрана є текст «За запитом «qzxjvw» нічого не знайдено.» і немає карток; був 1 запит `search/shows?q=qzxjvw`, статус 200.
- Очистив поле (Cmd+A, Backspace): скрипт знайшов 24 картки, перша — Breaking Bad, кнопка «Більше» на місці.
- Підмінив скриптом `fetch`, щоб пошуковий запит падав, і ввів `friends`: на знімку екрана є повідомлення «Не вдалося виконати пошук. Перевірте підключення до інтернету та спробуйте ще раз.»; потім повернув справжній `fetch`.
- Прочитав консоль: помилок немає; є лише повідомлення Vite і підказка про React DevTools.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми. Вибрана тема зберігається після перезавантаження сторінки. Готово, коли в режимі світлої теми фон и основні елементи зображуються в світлих тонах, в режимі темної теми зображуються в темних тонах. Перевір це в браузері, перевіривши колір у всіх основних елементів. Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх. Перед планом спитай мене про все, що незрозуміло. Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін. У Plan changes перелічи українською, що я просив змінити в плані, або напиши None. У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Light and dark theme toggle (Feature 3)

##### Context
The page is now always dark (`bg-slate-900`, `slate-*` colors in every component).
The user wants a toggle between a light and a dark theme. The chosen theme survives a page reload.
Done means: in the light theme the background and main elements are light; in the dark theme they are dark.

User answers:
- First visit (no saved choice): the theme follows the system (`prefers-color-scheme`).
- Two options only: light and dark.
- An icon button (☀ / ☾) to the right of the heading «Каталог серіалів».

##### Steps
0. First: add to `NOTES.md` the section `## Feature 3` with:
   - `### Prompt`: the user's prompt, unchanged.
   - `### Plan changes`: in Ukrainian, what the user asked to change in the plan, or `None`.
   - `### Plan`: this approved plan, unchanged, with every heading three levels lower (`#` → `####`, `##` → `#####`).
1. `src/index.css`: add `@custom-variant dark (&:where(.dark, .dark *));` (Tailwind v4), so `dark:` follows the `dark` class on `<html>`, not only the system setting.
2. `index.html`: a small inline script in `<head>` reads `localStorage['theme']`; if it is missing or invalid, it uses `matchMedia('(prefers-color-scheme: dark)')`. It sets the `dark` class on `<html>` before React renders, so the wrong theme does not flash on reload. Wrapped in `try/catch` (blocked storage → system theme).
3. `src/lib/theme.ts`: `Theme = 'light' | 'dark'`, `getInitialTheme()` (same logic as step 2), `applyTheme(theme)` (toggles the class and sets `color-scheme`), `saveTheme(theme)` (`localStorage`, errors ignored).
4. `src/hooks/useTheme.ts`: state from `getInitialTheme()`; on change calls `applyTheme` and `saveTheme`; returns `{ theme, toggle }`.
5. `src/components/ThemeToggle.tsx`: `<button type="button">` with the icon ☾ in the light theme and ☀ in the dark theme, `aria-label` «Увімкнути темну тему» / «Увімкнути світлу тему», `aria-pressed` not used (the label says the action).
6. `src/App.tsx`: a header row with the heading on the left and `ThemeToggle` on the right.
7. Colors: light classes by default, the current dark classes with `dark:`. Light palette: page `bg-slate-50`/`text-slate-900`, cards and search field `bg-white` with `ring-slate-200`, secondary text `text-slate-600`, rating `text-amber-600`, loader track `border-slate-300`, error box `bg-red-50 text-red-800 ring-red-300`, image placeholder `bg-slate-200`. Files: `App.tsx`, `ShowCard.tsx`, `SearchBox.tsx`, `Loader.tsx`, `ErrorMessage.tsx`. The amber buttons stay the same in both themes.
8. UI text is in Ukrainian.
9. Tests:
   - `src/lib/theme.test.ts`: saved value wins; no saved value → system theme (mocked `matchMedia`); invalid value → system theme; blocked `localStorage` does not throw.
   - `src/App.test.tsx`: clicking the toggle sets/removes the `dark` class on `<html>`, changes the label and saves to `localStorage`; a saved `light` gives a light page after a new render.
   - `src/setupTests.ts`: a default `matchMedia` stub (jsdom has none), and clearing `localStorage` and the `dark` class after each test.
10. No commit. The user asks for one when they are ready.

##### Decisions
- The theme is a class on `<html>`, not a React context: Tailwind reads it, and the inline script can set it before React.
- The logic of step 2 is duplicated in `index.html` and `theme.ts`, because the inline script cannot import modules. It is about 5 lines.
- After the user picks a theme, later system theme changes are ignored until `localStorage` is cleared.

##### Verification
- `npm run build`, `npm run lint`, `npx vitest run`.
- Browser (Claude in Chrome): `npm run dev`, 1280 px width.
  - For each theme, read by script `getComputedStyle` (background, text color, border/ring) of: page `<main>`, heading, search field, label, the first card, card title, year, rating, the «Більше» button, the toggle. Check that the background luminance is high in light and low in dark; screenshot of both.
  - Loader and error box: replace `fetch` (hanging / failing) and check their colors in both themes; if I cannot, I say so.
  - Toggle → reload → the same theme; check `localStorage['theme']`.
  - Clear `localStorage` and reload: the theme matches the system; I can check only the system theme this Mac has now.
  - Click the toggle with the mouse, not only with a script.
  - Read the console errors and report them.
- The report says what I checked, what I saw and what I did not check.

### Code review

- `/code-review` (рівень за замовчуванням, без дрібних зауважень і без помилок, що були до змін) не знайшов важливих проблем: «No important findings». Знахідок для рішення не було.

### After review

None

### Browser check

Перевірку в браузері я зробив у Chrome за адресою `http://localhost:5173`, вікно шириною 1280 px. У macOS зараз світла тема.

- Відкрив сторінку без збереженого вибору і через 1,5 с зчитав кольори скриптом (`getComputedStyle`). Тема світла, `localStorage['theme']` порожній. Фон сторінки майже білий. Картки, поле пошуку і кнопка теми білі. Заголовок, назви карток і текст у полі темні. Підпис поля і рік сірі, рейтинг бурштиновий, кнопка «Більше» бурштинова з темним текстом.
- Зробив знімок екрана. Видно світлу сторінку і кнопку ☾ праворуч від заголовка «Каталог серіалів».
- Клікнув мишею на кнопку теми і зчитав кольори скриптом. Тема темна, у `localStorage['theme']` записано `dark`, підпис кнопки «Увімкнути світлу тему». Фон сторінки темно-синій, картки і поле пошуку темні. Заголовок, назви карток і текст у полі світлі. Підпис поля і рік світло-сірі, рейтинг бурштиновий, кнопка «Більше» не змінилась.
- Зробив знімок екрана. Видно темну сторінку і кнопку ☀.
- Через 0,8 с ще раз зчитав кольори кнопки теми, бо перше зчитування припало на анімацію переходу. Іконка бурштинова, фон кнопки темно-сірий (курсор був на кнопці).
- Перезавантажив сторінку. Тема лишилась темною, у `localStorage['theme']` значення `dark`.
- Підмінив скриптом `fetch` на запит без відповіді і ввів у поле пошуку текст скриптом, у темній і у світлій темі. Тему перемикав скриптом (`click()`). Індикатор завантаження: у темній темі текст світло-сірий, а кільце темно-сіре з бурштиновим верхом. У світлій темі текст сірий, а кільце світло-сіре з бурштиновим верхом.
- Підмінив скриптом `fetch` на запит, що падає, і ввів у поле інший текст, в обох темах. Повідомлення про помилку: у темній темі фон темно-червоний, текст світлий. У світлій темі фон світло-рожевий, текст темно-червоний.
- Повернув справжній `fetch` і ввів скриптом безглуздий запит, в обох темах. Видно «За запитом «…» нічого не знайдено.»: у темній темі текст світло-сірий, у світлій сірий.
- Очистив поле скриптом. На сторінці знову 24 картки.
- Видалив скриптом `theme` з `localStorage` і перезавантажив сторінку. Тема світла, як у системі.
- Прочитав консоль. Помилок немає. Читав лише після останнього завантаження сторінки.

## Feature 4

### Prompt

Наступна фіча: клік на картку серіалу  відкриває мадальне вікно з докладними даними про серіал: оригінальна назва та назва мовою браузера користувача (якщо така назва є), рейтинг серіалу, вікно з делькома скріншотами чи постерами серіалу (якщо такі є), перелік головних та другорядних акторів, якщо API віддає окремо головних і другорядних акторів, якщо ні - то просто перелік акторів, додатково запитай мене яку ще інформацію треба показувати, яка є у відповідях API на будь-який серіал. Модальне вікно закривається кнопкою, клавішею Esc і кліком поза модальним вікном, у вікні немає undefined, null і порожніх полів. Після перезавантаження сторінки відкривається голована сторінка, а не модальне вікно. Готово, коли ти перевіриш всю функціональність як описано пище, а також перевіриш відсутність пустих та невизначених полів. Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив. Якщо в консолі є помилки, наведи їх. Перед планом спитай мене про все, що незрозуміло або що потребує уточнення. Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan. У Prompt встав цей промпт без змін. У Plan changes перелічи українською, що я просив змінити в плані, або напиши None. У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Прибрати з модального вікна рядки «Тип» і «Розклад», а також поля `type` і `schedule` з даних API.
- Після code review:
  - вікно не закривається, якщо виділення тексту почалося всередині вікна і закінчилося на фоні;
  - назва мовою браузера береться лише з країн, де ця мова єдина основна (без CA, BE, CH для англійської, французької, нідерландської й німецької);
  - Tab і Shift+Tab тримають фокус усередині вікна;
  - абзаци опису розділені пробілом;
  - довгі назви на картках знову обрізаються до двох рядків;
  - посилання з API показуються лише для `http:` і `https:`;
  - зображення, яке не завантажилось, пропускається, а фото актора замінюється сірим кружком.
  - якщо `navigator.languages` порожній, мова береться з `navigator.language`.

### Plan

#### Plan: Show details modal (Feature 4)

##### Context
A click on a show card opens a modal with details from TVmaze. The modal closes by a button, Esc, or a click outside it. A page reload shows the catalog, not the modal. The modal never shows `undefined`, `null` or empty fields.

User answers:
- Extra fields: summary; genres, status, language; years, runtime, network/web channel with country; links (official site, IMDb, TVmaze). Type and schedule are not shown and not kept in the API data.
- Localized name: browser language → country table, first match from `navigator.languages`.
- Images: posters and backgrounds, up to 10, with «назад/вперед» buttons.
- Cast: one list «Актори» (the API has no main/secondary split), with photo, name and character.

##### Steps
0. First: add `## Feature 4` to `NOTES.md` with `### Prompt` (prompt unchanged), `### Plan changes` (Ukrainian, or `None`), `### Plan` (approved plan, headings three levels lower).
1. `src/api/tvmaze.ts`: `fetchShowDetails(id, signal)` → one request `GET /shows/:id?embed[]=cast&embed[]=images&embed[]=akas`. `toShowDetails(raw)` maps to a `ShowDetails` type where every optional field is `null` or an empty array, never `undefined` or `''`. Links are kept only if they are `http:` or `https:`.
2. `src/lib/localizedName.ts`: `pickLocalizedName(akas, languages, originalName)`. Small map, e.g. `uk→UA`, `de→DE/AT`, `fr→FR`, `es→ES`, `pl→PL`, with only countries where the language is the one main language (no CA, BE, CH for en/fr/nl/de); a region in the tag (`pt-BR`) wins if it is one of the language's countries. Returns `null` if no match or the name equals the original. If `navigator.languages` is empty, `[navigator.language]` is used.
3. `src/lib/summaryText.ts`: HTML summary → plain text with `DOMParser` `textContent` (no `dangerouslySetInnerHTML`), with a space between paragraphs, lines and list items.
4. `src/hooks/useShowDetails.ts`: loads details for the selected id; states loading / error / success; aborts on close.
5. `src/components/ShowModal.tsx`: overlay + `role="dialog"` `aria-modal`, close button «Закрити», Esc listener, click on the overlay closes (only when the mouse went down on the overlay too, so a text selection that ends there does not close it), click inside does not. Tab and Shift+Tab keep focus inside the modal. Focus goes to the close button and returns to the card. Page scroll is locked while open. Loader and error (with «Спробувати ще раз») inside the modal.
6. `src/components/ImageGallery.tsx`: one image at a time, counter «3 / 10», buttons hidden when there is one image; no gallery when there are none. An image that fails to load is skipped; a cast photo that fails to load becomes the grey placeholder.
7. Sections show only when their value is not empty: rating, localized name, details list, summary, links, cast. Status is translated to Ukrainian; genres and language stay as the API gives them.
8. `ShowCard` gets a `<button>` on the name, stretched over the card (keyboard works; the two-line clamp is on a span inside the button); `ShowGrid` and `App` pass `onSelect`. Selected id is React state only, not the URL, so reload shows the catalog.
9. UI text in Ukrainian.
10. Tests: `localizedName.test.ts`, `summaryText.test.ts`, `toShowDetails` in `tvmaze.test.ts`; `App.test.tsx`: card click opens modal, button / Esc / overlay close it, inside click does not; a show with all optional fields `null` gives no «undefined», «null» or empty headings.
11. No commit.

##### Decisions
- Custom dialog, not native `<dialog>`: jsdom has weak `showModal` support, and tests need it.
- TVmaze `name` is treated as the original name.
- No new dependencies.

##### Verification
- `npm run build`, `npm run lint`, `npx vitest run`.
- Browser (Claude in Chrome, `npm run dev`): open 3+ shows by mouse click, incl. one with few data; check each close method; reload with modal open → catalog; script scan of the modal text for `undefined`, `null` and empty elements; gallery buttons; console errors.
- Report: what I checked, what I saw, what I did not check (e.g. other browser languages only by script override).

### Code review

`/code-review` знайшов 9 зауважень: 5 важливих і 4 дрібні.

1. Вікно закривалось, якщо виділення тексту починалось усередині вікна, а кнопку миші відпускали над фоном. Рішення: виправити, як запропоновано (закривати, лише якщо і `mousedown`, і `click` були на фоні).
2. Назва «мовою браузера» могла бути іншою мовою, бо в таблиці мов були країни з кількома мовами (`en→CA`, `fr→BE/CH`, `nl→BE`, `de→CH`). Рішення: виправити, як запропоновано (лишити тільки країни з однією основною мовою).
3. Tab і Shift+Tab виводили фокус з вікна на елементи за фоном. Рішення: тримати фокус усередині вікна.
4. Абзаци опису зливались без пробілу (`<p>A.</p><p>B.</p>` → «A.B.»). Рішення: виправити, як запропоновано (пробіл між блоками і тест без `\n` між абзацами).
5. Довгі назви на картках, імовірно, більше не обрізались до двох рядків, бо `line-clamp-2` стояв на `h2`, а текст був у кнопці. Рішення: виправити, як запропоновано (`line-clamp-2` на `span` усередині кнопки).
6. Якщо `navigator.languages` — порожній масив, запасне `navigator.language` не спрацьовувало. Рішення: користувач попросив варіанти, а потім вибрав варіант A (`navigator.languages`, якщо масив не порожній, інакше `[navigator.language]`).
7. Посилання з API (`officialSite`, `tvmazeUrl`) не перевірялись на схему, тож `data:` проходило. Рішення: виправити, як запропоновано (лишати тільки `http:` і `https:`).
8. Битий файл зображення в галереї або фото актора давав порожній блок. Рішення: виправити, як запропоновано (обробник `onError`).
9. У «Plan changes» стояло `None`, хоча після затвердження плану користувач попросив прибрати «Тип» і «Розклад». Рішення: записати зміни в план.

### After review

- Виправити пункти 1, 2, 4, 5, 7 і 8 так, як запропонував `/code-review`.
- Пункт 3: тримати фокус усередині вікна.
- Пункт 6: пояснити, які є варіанти. Після пояснення користувач вибрав варіант A.
- Пункт 9: записати зміни в план.

### Browser check

Перевірку я робив у Chrome за адресою `http://localhost:5173`, вікно шириною 1140 px. Сторінку обслуговував dev-сервер Vite, який уже працював для цього проєкту.

Перша перевірка:

- Відкрив сторінку. Видно каталог із картками.
- Клікнув мишею по картинці картки Breaking Bad. Відкрилось вікно: заголовок «Во все тяжкие», рядок «Оригінальна назва: Breaking Bad», ★ 9.2, галерея «1 / 10». Рядки таблиці: Жанри, Тип, Статус, Мова, Роки показу, Тривалість серії, Розклад, Канал.
- Зчитав скриптом `navigator.languages`: `ru-RU, ru, en-US, en`. Тому назва російською правильна. У відповіді API є також українська назва «Пуститися берега». `ended` = `2019-10-11`, тож «2008–2019» відповідає API.
- Клікнув «Вперед». Лічильник став «2 / 10», але картинка була схожа на першу. Скрипт показав, що це інший файл постера (`2400.jpg`).
- Клікнув «Вперед» ще двічі. Лічильник «4 / 10», видно інший постер.
- Прокрутив вікно вниз. Видно «Опис», 11 акторів із фото і ролями, посилання «Офіційний сайт», «IMDb», «TVmaze». Скриптом перевірив, що сторінка під вікном не прокручується (`body` має `overflow: hidden`).
- Скриптом запросив зображення Breaking Bad з API. Там 26 постерів і 1 кадр (background), і кадр стоїть після 25 постерів, тож через ліміт у 10 він не потрапляв у галерею. Після цього я змінив порядок: головне зображення, потім кадри, потім постери.
- Перезавантажив сторінку з відкритим вікном. Вікна немає, видно 24 картки.
- Клікнув по Breaking Bad, потім «Вперед». На «2 / 10» тепер кадр.
- Натиснув Esc. Вікно закрилось, прокрутка сторінки повернулась, фокус на картці Breaking Bad.
- Клікнув по Firefly. Заголовок «Светлячок», галерея «1 / 5».
- Клікнув мишею по тексту всередині вікна. Вікно лишилось відкритим.
- Клікнув по темному фону поза вікном. Вікно закрилось.
- Клікнув по Game of Thrones, а потім по ✕. Вікно було закрите, але я не перевірив, що воно перед тим відкрилось.
- Повторив: клікнув по Game of Thrones, скрипт показав відкрите вікно «Игра престолов». Клікнув ✕, вікно закрилось.
- Скриптом відкрив усі 24 картки і шукав `undefined`, `null`, `NaN` і порожні елементи. Перший прохід дав хибні збіги (без урахування регістру `nan` є в слові «financial»). Другий прохід (межі слів, з урахуванням регістру): 24 з 24 без проблем.
- Скриптом знайшов в API серіал без рейтингу, опису і картинки. Ввів у поле пошуку «Domowe przedszkole» і клікнув по картці. У вікні лише Жанри, Тип, Статус, Мова, Розклад, Канал і посилання «TVmaze». Скрипт: немає `undefined`, `null`, `NaN`, порожніх елементів 0.
- Натиснув Esc і клікнув кнопку теми. Увімкнулась темна тема.
- Підмінив скриптом `fetch`, щоб запит даних серіалу падав, і відкрив картку скриптом. У вікні повідомлення «Не вдалося завантажити дані про серіал…» і кнопка «Спробувати ще раз».
- Повернув справжній `fetch` і клікнув «Спробувати ще раз». Дані завантажились.
- Прочитав консоль. Помилок немає.
- Натиснув Esc і клікнув кнопку теми. Тема світла, `localStorage['theme']` = `light`.

Після того як я прибрав «Тип» і «Розклад» з вікна:

- Перезавантажив сторінку скриптом і відкрив першу картку скриптом. Рядки таблиці: Жанри, Статус, Мова, Роки показу, Тривалість серії, Канал. Зробив знімок екрана. Сторінка була в темній темі, `localStorage['theme']` = `dark`.
- Прочитав консоль. Помилок немає.

Після того як я прибрав `type` і `schedule` з даних API:

- Перезавантажив сторінку скриптом і відкрив першу картку скриптом. Ті самі 6 рядків таблиці.
- Прочитав консоль. Помилок немає.

Після виправлень за code review:

- Перезавантажив сторінку. Підставив скриптом довгу назву у дві картки: одну з новою розміткою, одну зі старою (`line-clamp-2` на `h2`). Збільшений знімок: нова назва обрізана до 2 рядків із «…», стара займає 3 рядки.
- Перезавантажив сторінку і клікнув по Breaking Bad. Протягнув мишею виділення від «Drama, Crime…» до фону праворуч від вікна. Вікно лишилось відкритим, текст виділився.
- Поставив скриптом фокус на «Закрити» і натиснув Shift+Tab. Фокус перейшов на посилання «TVmaze» у вікні.
- Натиснув Tab. Фокус повернувся на «Закрити».
- Скриптом відкрив усі 24 картки. 24 з 24 без проблем, злитих речень в описах немає, натискання і клік по фону закривають кожне вікно. У трьох описах, які я переглянув в API, не було двох абзаців підряд.
- Прочитав консоль. Помилок немає.

Після виправлення для порожнього `navigator.languages` (варіант A):

- Перезавантажив сторінку скриптом і двічі відкрив першу картку скриптом. Зі справжніми мовами заголовок «Во все тяжкие». Після підміни `navigator.languages = []` і `navigator.language = uk-UA` заголовок «Пуститися берега». Потім повернув справжні мови.
- Прочитав консоль. Помилок немає.
