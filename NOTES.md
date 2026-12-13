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
