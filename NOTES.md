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
