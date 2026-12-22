# Play Pot: staff guide

A one-hand, mobile-first capacity and family-timer tool for the Play Pot area at Children's Museum Singapore.

The site is an installable web app. Staff use the shared six-digit staff PIN to open it, and each phone independently controls its own Play Pot record in that browser's local storage. The phone also sends an anonymous, read-only mirror of families currently inside to a separately protected owner dashboard. Other staff phones cannot view or change one another's records.

## Operating rules

- Capacity is derived only from families shown under `Inside now`.
- The normal Play Pot count is 15 pax (the app shows pax to staff as "people").
- Entry above 15 pax uses one simple amber button and a second confirmation. New entry above the maximum of 20 is always blocked, shown in red.
- Colours keep one meaning each: violet (green in Jolly, Breezy and Bubbly) for adding or safe actions, amber for over the normal 15 or overdue, red for checking out, deleting, resetting, or the stop at 20.
- `Jolly` (the cute blue pot), `Breezy` (Peranakan flowers, with larger small print), `Bubbly` (an aquarium of sea creatures, some cute and some deep-sea monsters) and `Darren` (the dark aura) change only the look. The switch is beside `Inside now` and on the PIN screen; each phone remembers its own choice, and a phone that has not chosen shows Jolly.
- In Jolly and Darren the people at the top stand still until someone taps one of them. In Bubbly the sea creatures drift slowly, and a tapped one does a trick. It is only for fun and changes nothing.
- The little figures on each row are that family: a tall one for each adult and a short one for each child.
- The pause button beside the theme names turns the animations off in every theme, and the play button turns them on again. Each phone remembers this too. Timers, counts and colours work the same either way.
- Each family starts with a 15-minute limit. Tapping a family's details opens one `Edit` panel: adults and children, then the time limit (one minute at a time), then the description, then `Save changes`. A count increase above 15 pax still needs confirmation.
- Family numbers are allocated only on successful entry. They continue while an active or recent recovery record exists, then restart at #1 when the tracker is completely empty.
- The entry button locks for 700 milliseconds after the first tap and shows `Added ✓` after a verified phone save. This prevents a rapid double tap without slowing the next family.
- Adult and child counts start at 1 adult and 1 child for every family. Check both counts before tapping `Enter`, because it works straight away. The visual identifier is optional.
- Visual identifiers should be short, neutral clothing or object descriptions. Do not record names, ethnicity, nationality, ticket numbers, photos, or dates of birth.
- A compact `Next due` strip always points to the family whose timer reaches its limit first. It is an indicator only and never performs an automatic OUT.
- On Android phones, two long vibrations mean a family's time has just run out. This needs Play Pot open on screen; if the phone was locked or in another app, it vibrates when staff return. iPhones cannot vibrate, so the edge of the screen also flashes amber on every phone.
- Families are listed by due time: the family due next is at the bottom, directly above the `Enter` button, and newer families are higher up. The cards share the rest of the screen: they are roomy with a few families and get slimmer as more come in, so on most phones everyone up to 15 people is visible without scrolling. The slimmest cards leave out the IN time and the pencil; tapping the family still opens `Edit`, which shows the full description. Each timer fills up as its time is used.
- To move a family, hold its row for about half a second until it lifts, then drag it. The order is remembered on that phone only and never changes a timer or a count. New families still arrive at the top. After rows are moved, the bottom one may not be the next due; the `Next due` bar above the `Enter` button always shows the right one.

## Device memory and read-only live view

`Out` first asks for confirmation with `No` on the left and `Yes, check out` on the right. Tapping anywhere outside the box means `No`, here and in every other confirmation. A confirmed OUT also offers a short undo. For accidental check-outs, a small `Checked out` button beside the theme names, above the active family cards, keeps the family number, adult/child count, visual, IN time, OUT time, and timer setting for up to 15 minutes. `Put back inside` restores a family with its original IN time. Staff can also manually delete one recent record after a second confirmation, with `No` on the left and `Yes, delete` on the right.

`Reset` at the top right clears the whole phone to a clean slate: every family inside and every checked-out record, after a `No` / `Yes, reset all` confirmation. Numbering then starts again at #1. It cannot be undone. Each theme clears the list with its own short animation; the reset is already saved, so the next family can be entered straight away.

After 15 minutes, the completed family record is removed from this phone's current and backup site storage while the app is open, or immediately on the next opening if the app was closed. This is recovery-only, not permanent visitor history. Corrections and restores can reveal a true count above 20, but all new entry stays blocked until the live count returns to 20 or below.

If the server cannot be reached within 4 seconds, a phone that has already accepted the staff PIN in the last 30 days opens its own saved record anyway. Play Pot also keeps a copy of its own page on the phone, so it can open with no signal at all once it has been opened there with a connection. With a working signal it always loads the newest version; if the page takes more than 4 seconds, the saved copy opens and the newest one is saved for next time. Sign-in, live updates and the owner dashboard are never saved.

Clearing browser or installed-app site data erases that phone's Play Pot record. Use one phone for one operating record because devices do not share capacity.

The private owner dashboard is view-only. It shows the total pax across all active phones, anonymous phone labels, current families, counts, timers, visuals, and an entry total for the active device session. It has no route or control for admitting, editing, restoring, deleting, or checking out a family on a staff phone. Completed family details are not kept in the shared dashboard, and an inactive phone's anonymous live record expires after 12 hours.

All operational actions remain manual. The app never admits, edits, restores, deletes, or checks out a family by itself. The only automatic record action is the existing privacy cleanup that removes a completed `Checked out` recovery record after 15 minutes while open, or on the next opening.

## Local development

The app uses vinext, browser-local storage for each phone's authoritative operational record, and D1 for the temporary read-only live mirror. The server separately protects staff and owner sessions.

```bash
pnpm install
pnpm run dev
pnpm test
```
