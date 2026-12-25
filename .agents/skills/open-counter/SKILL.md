---
name: open-counter
description: Turn the sample omakase restaurant site into the owner's own booking site. Fits the name, wordmark, colors, copy, number and layout of counter seats, sittings, course, ingredients that can and cannot be replaced, price, deposit and refund terms, origins, photos, contact details, tab titles and share image to the restaurant, connects database and storage, copies the sittings, course, booking questions, details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their restaurant details, asks to fit the site to their restaurant or another counter with numbered seats, connect a database or storage ("DB 연동해줘"), receive real bookings, edit the course, seats or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the counter

The tables, migrations and admin already exist; only the database and storage are
not connected. What guests see now is a sample from `src/lib/sample-counter`, and
booking requests stay in their own browser. This skill makes that sample the owner's
restaurant, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with restaurant details, or "우리 식당에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:counter` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-counter/items.ts`. Note what is filled in, what is blank and what still
   says 페일시더, Pale Cedar, 견본 or 적는 자리. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name, how many seats and where the row is broken by a corner or pillar, the
   most people one booking may take, start time and length of each sitting, weekly closed days, every
   course item in order with **all ingredients in it** and what is served instead, which ingredients
   can never be replaced, price and deposit per person, refund terms, origins, notice before a
   sitting, map link, owner and business number, the chef's own introduction, a logo and photos if
   they have any, bookings already taken elsewhere, and the admin email and password (step 9). Do not
   ask again for what was given. If the owner says to decide or leaves something open, keep the
   sample there and list it at the end. **Ingredients, replacements, allergy notes and origins are
   never yours to decide**: a wrong one can hurt a guest. Leave the place to fill in. Keep working on
   what is already known.
3. **Fit the site to the restaurant.** Change every place in the table below. Then open the home,
   `/course`, `/space`, `/guide`, `/location` and `/reserve` at 1440px and 390px. Check that the
   number of rests matches the seats, choose each ingredient once and compare the changed course with
   what the owner said, and check one total and one refund amount by hand.
   `grep -rniE "페일시더|pale.?cedar" src public docs/brand` must find only the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the restaurant.** Run `pnpm seed:counter`. It uploads the photos and registers the
   sittings, booking questions, course and restaurant details. The sample bookings are made
   up, so they are not copied: every seat starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken seats.** Block every seat already promised by phone or on another service in
   관리자 → 자리 막기. **Do not switch to live while a seat already promised elsewhere is still
   open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the seats and the calendar with
   what you checked in step 3 (or the sample). Send one booking request with one ingredient to avoid,
   see it in 관리자 → 예약 with the changed course, confirm it, cancel it and delete it. Check that the
   seat becomes free again, that a closed day offers nothing, and that an ingredient that cannot be
   replaced stops the booking. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the restaurant

Use only what the owner gave. Never invent awards, stars, press, a teacher's name, years of
experience or reviews; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name, Korean name, the vertical line, contact, address, business number | `counter` in `src/lib/sample-counter/items.ts`. The vertical line reads best within twelve letters |
| Hero photos | `hero.image` 16:9 and `hero.mobileImage` 9:16. Leave plain table surface where the seats go: the lower half on wide screens, the right half on phones |
| Counter surface | `public/counter/wood.webp` behind the seats in the booking screens, and `--wood` in `src/app/globals.css` |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Seats | `seats`: `count` (2 to 14), `party` (most people in one booking), `notes`. For an L-shaped or divided counter put the seat before each corner in `gaps` (`[5]` breaks between 5 and 6): the site draws a wider space there and never recommends sitting across it |
| Sittings | `sittings`: `startsAt` in minutes from midnight (`1050` is 17:30, steps of 10), `minutes`, `week` from Sunday. Two sittings may not overlap |
| Closed days, notice, months ahead | `closures` (`12-25` every year, `2027-02-08` that day only), `booking.lead`, `booking.months`. Ask for 설날 and 추석: they move each year |
| Course | `course.steps` in serving order. `uses` lists every ingredient a guest may avoid; `swaps` lists what is served instead, best first, each with its own `uses` |
| Ingredients guests can avoid | `course.ingredients`. `remove: true` when it is simply left out (고추냉이). An ingredient in a step without a fitting swap is shown as 바꿔 드릴 수 없는 재료 and stops the online booking |
| Price, deposit, refunds | `course.price`, `course.deposit` per person and `course.refunds` (`days` before, `percent` of the total). The limit is 40% (`PENALTY_LIMIT`), the rate the consumer dispute standard revised on 2025-12-18 recommends for restaurants that prepare to order. If the owner wants more, explain this and do not raise the limit yourself |
| Raw fish and allergy notes, origins | `caution`, `origins`. Keep the sentence that says staff ask again at the seat |
| Chef | `chef`. Only the owner's own words |
| Hands, ingredients, space photos | `hands` and `materials` 4:5, `places` and `location.image` 3:2, course photos 1:1 |
| What guests are asked | `questions` in the same file |
| Another counter (cocktail bar without online alcohol sales, tempura, tea) | `grep -rn "초밥\|주방장\|젓가락" src/services src/app src/lib/sample-counter`. Seats, ingredients and prices work as they are |
| Colors | The `:root` block under "사이트 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Fonts | The `@fontsource` packages imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-latin`, `--font-myeong` |
| Photos | `public/counter/`, with a 640px copy named `-s`. `public/pieces/` holds the cut-out chopsticks, rest and sushi that show the seats; keep them. Without photos, keep the sample ones that still fit and give the owner the list of what to replace |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:counter` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "식당 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: sittings, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or seat is missing | Check in this order: 쉬는 날, the weekdays of the sitting, 자리 막기, bookings already made, then the notice before a sitting. |
| "그 사이 값이 바뀌었어요" | The guest opened the page before a price changed. Reloading shows the new total. |
| Every ingredient says it cannot be replaced | A course item uses it and has no swap without it. Add a swap in 코스와 재료, or keep it if that is true. |
| The course cannot be saved | A refund is above the deposit, the deposit is above 40% of the price, or an item uses a deleted ingredient. The message names which. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, course and prices the owner did not give.
- The live site looks like the one just checked, except that every seat not blocked is open.
  Give the full admin address and say where things are: 예약 to see each sitting and confirm requests,
  자리 막기 for seats taken by phone, 코스와 재료 for the course, replacements, price and refunds,
  부와 시각 for the sittings, 식당 정보 for photos, seats, closed days, notes and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  guest with how to pay the deposit. There is no online payment, and a request holds its seats
  until the owner cancels it.
- Bookings taken by phone or on another service are not synced. Block those seats right away.
- **Allergies written in a booking must be asked again at the seat.** The site passes them on; it
  does not make the food safe.
- Names, phone numbers and avoided ingredients are kept until the owner deletes them. The consent
  text promises one year, so delete old bookings with 개인정보까지 완전히 지우기.
- The site does not sell alcohol. Drinks are ordered at the counter.
- The origins and the chef's introduction still marked 적는 자리 or 넣는 자리 must be filled in before
  taking bookings. List them by name.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-counter` to change a live site. Use the admin.
- Do not delete `src/lib/sample-counter`, `public/counter` or `public/pieces`: the screens, stories
  and tests use them.
- Do not remove the primary key of `taken_seats` or write a booking without its seats:
  it is what stops two people from taking the same seat.
