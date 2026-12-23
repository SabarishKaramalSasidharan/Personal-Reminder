# Design Log — Milestones (Personal event tracker)

## Decisions

### 2026-12-22 — Carry each child’s color through the combined vaccine view

- Use the saved card color for the next-vaccine panel, scheduled cards, and timeline entries in **All children**. Print each child’s name as a label alongside the color.

### 2026-12-22 — Put the completion action on scheduled cards

- Show **Mark as done** on scheduled vaccination cards, including past dates. The action opens the confirmation form with the date field focused. Saving requires the actual date given.

### 2026-12-22 — Keep appointment planning and confirmation separate

- Keep the original due date and let the account owner set a per-record seven-day planning target or enter the date the clinic booked. Use the actual date given for completed doses. [Ministry of Health and Family Welfare immunization record guidance](https://www.mohfw.gov.in/sites/default/files/Routine%20Immunization%20Manual%20For%20Health%20Workers.pdf#page=141)
- Require an explicit **Confirm given** action with the actual date. Group the confirmed history in a date-first timeline, with child colors and multiple doses listed together on the same day.

### 2026-12-22 — Lead with the next recorded vaccination date

- Surface the earliest upcoming record on Home and Vaccines. Apply the child filter to the featured record and let parents expand the vaccination history and card-review entries as needed.
- Show the appointment booking reminder 10 calendar days before the recorded due date. Ellie can alert when opened during that window. A Calendar file includes a 10-day alert at 9 a.m. local time. Delivery from Ellie while closed requires a push service. [WebKit Web Push guidance](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) · [Apple Calendar import](https://support.apple.com/guide/calendar/import-or-export-calendars-icl1023/mac)

### 2026-12-16 — Keep vaccinations by child in Ellie

- Use a **Vaccines** tab with child filters, card colors, and separate scheduled, given, and review states. Retain the card's due date and actual vaccination date as separate fields. [National Health Mission immunization record guidance](https://nhm.gov.in/New_Updates_2018/NHM_Components/Immunization/Guildelines_for_immunization/Immunization_Handbook_for_Health_Workers-English.pdf#page=143)
- Use the existing verified account sync and backups for vaccination records. Keep the card transcription in a private import file so the account owner can review it and choose when to add it.

### 2026-12-16 — Use direct password sign-in in the iPhone Home Screen app

- Let a verified Google user set an Ellie password in a computer browser. The same account can then sign in directly in the original Home Screen app, which holds the saved milestones. [Firebase password setup](https://firebase.google.com/docs/auth/web/manage-users#set_a_users_password)
- In the iPhone Home Screen app, show the steps for signing in directly. Firebase's popup flow can wait for a response indefinitely when iOS fails to open its separate sign-in window.

### 2026-12-16 — Let Gmail users verify through Google sign-in

- Offer **Continue with Google** on the account form and while email verification is pending. Firebase verifies the identity through Google, and Firestore still checks for a verified owner before accepting milestone writes. [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)
- Keep the explicit transfer from the original installation so the owner can confirm the destination account and the number of milestones before uploading.

### 2026-12-04 — Give Ellie a separate Firebase project

- **Agreed with Sabarish:** use an Ellie-only Firebase project. Cloud Firestore stores milestones and Firebase Authentication signs users in. Firestore rules limit each list to its verified owner.
- **Implementation choice:** sign in with email and password, verify the email, and retain the on-device sync queue. The previous Supabase setup was a local prototype.

### 2026-12-04 — Confirm the account transfer before clearing the phone’s list

- Keep the local source until the account confirms each milestone’s ID, title, date, notes, and repeat settings. Show the account count after a successful sync so it can be checked on a second device.

### 2026-12-03 — Sync milestones through an account

- **Agreed with Sabarish:** sync automatically across phones using an account. Keep offline edits on the phone until they can sync. The original device can move its existing milestones after signing in.
- **Implementation choice:** use Supabase with email sign-in codes, an account-scoped data store, and a local queue. Keep the greeting name and appearance per device. The hosted project and live rollout are open.

### 2026-12-03 — Put the next milestone first on mobile

- Use an evergreen date card to show the next milestone or the most urgent due date. Keep upcoming reminders and family milestones within reach, and give the Milestones list room for names and dates to wrap.
- Put Add beside Home and Milestones. Use a predictable sheet for editing and an explicit action to complete a recurring reminder.

### 2026-10-02 — App and mascot renamed to "Ellie"
- **Chosen by Sabarish:** one shared name for the app and the elephant mascot: **Ellie** (short for elephant; warm, friendly). Picked over Memo, Smriti, and Aana. Replaces the app name "Milestones" and the mascot placeholder "Milo".
- **Applied to:** page title, iOS home-screen label, manifest name/short_name, logo wordmark (lowercase "ellie" in Oswald), splash, top bar, backup filename.
- **Kept on purpose:** "milestone" is still the word for an entry ("No milestones yet"). Internal storage keys (`milestones.v1`, `milestones.settings`) are unchanged so existing data and old backups still load. Repo/URL (`Personal-Reminder`) unchanged.

### 2026-09-30 — Build as an installable PWA, not native or LWC
- **Chosen:** A self-contained Progressive Web App (vanilla HTML/CSS/JS, no build step, no server). Installs to the home screen on both iPhone (Safari → Add to Home Screen) and Android (Chrome → Install), runs fullscreen, works offline, stores data on-device in `localStorage`.
- **Why:** Sabarish asked for "a proper app that works in iPhone or Android." A true native app (Swift/Kotlin/React Native/Flutter) needs Xcode/Android Studio and App Store/Play accounts — not installable onto his phone by us, and heavy to maintain. LWC/SLDS (the repo house rule) can't run standalone on a phone and would look like enterprise CRM. A PWA is the only path that actually lands a working app on both phones today with zero backend.
- **Deviation logged:** Intentionally did NOT use SLDS 2 / LWC for this personal life app. Flagged to Sabarish; open to revisiting if he wants the SLDS look.

### 2026-09-30 — Five categories, five tracking "modes"
- **Categories:** Baby 🍼, Anniversary 💍, Pet health 🐾, Family 🎂, Other ⭐ (color-accented).
- **Modes** (each entry picks one; category sets a sensible default):
  - `age` — exact years/months/days since a birth date + next-birthday countdown (baby's exact age).
  - `anniversary` — years elapsed + countdown to next anniversary (marriage).
  - `recurring` — last-done date + repeat interval → next due date, overdue/soon flags (cat deworming, vaccine boosters).
  - `countdown` — one-off future date.
  - `elapsed` — one-off past date.
- **Why:** Covers everything requested (baby age, anniversaries, cat deworming + vaccination cycles, family birthdays, baby vaccine dates) with one flexible model instead of five bespoke screens.
- Cards auto-sort by soonest relevant event; overdue items surface with a red "Due" pill.

## Review feedback

### 2026-12-22 — Make the children easier to distinguish in All children

- Sabarish shared the combined view in this chat and asked for a clearer pink and blue distinction. The local preview now colors each child’s records and filter chip.

### 2026-12-22 — Show a direct action for a completed vaccination

- Sabarish shared the past-date card in this chat and asked for a visible completion button. Added **Mark as done** on the card in the local preview.

### 2026-12-22 — Improve the history and confirm vaccinations manually

- Sabarish shared the past-due visit and the collapsed history in this chat. He asked for seven-day planning, manual vaccination confirmation, and a visual timeline. All three are in the local preview. Publication is open.

### 2026-12-22 — Make the next vaccination and booking date easy to find

- Sabarish shared the active Vaccines screen in this chat and requested a notification 10 days ahead to book the doctor. The local build features the next vaccination with its booking date and provides Calendar export. Closed-app Ellie push setup is open.

### 2026-12-16 — Track both children's vaccinations from their booklets

- Sabarish shared three booklet photos and identified the blue and pink records in this chat. Handwritten dates and product labels supplied the entries. Grouped visits stay together, and unclear administration details are marked for review.
- The local tracker and private import are ready. Publication to the existing iPhone app is open.

### 2026-12-16 — Google sign-in did nothing on the iPhone

- Sabarish reported in this chat that the Google sign-in button registered his tap and showed no window or result. Prepared a direct sign-in path for the original app. Publishing and the iPhone transfer are open.

### 2026-12-16 — The verification email never arrived

- Sabarish reported in this chat that Ellie said the email was sent and he checked the intended inbox and Spam.
- Sabarish confirmed the Google sign-in settings in Firebase. The transfer from the iPhone is open.

### 2026-12-03 — Sabarish shared Ellie’s iPhone screens

- **Source:** Four screenshots supplied by Sabarish in this chat.
- **Addressed in the redesign:** Long recurring-reminder titles and date details need room to be read on the phone. The new cards wrap text and keep the next due date visible.
- **Open:** Preserve the 12 saved milestones when the redesigned app is published. Retain the existing app address and use a JSON export for an independent copy that includes notes and repeat intervals.

## Iterations

### 2026-12-22 — Applied pink and blue to the combined vaccine view

- Verified distinct surfaces for records from both children on the same day, readable name labels in light and dark mode, and the layout at phone and desktop widths.

### 2026-12-22 — Added Mark as done to past-date vaccination cards

- Checked the direct action at 320, 390, and 900 pixels. Canceling preserves the scheduled record. Confirming the actual date moves the entry to the timeline.

### 2026-12-22 — Added clinic appointment planning and a date-first timeline

- Verified the seven-day target, separate booked date, explicit confirmation with an actual date, and same-day grouping at phone and desktop widths. Checked that older account records still match during transfer when appointment fields are blank.

### 2026-12-22 — Added a next-vaccine summary and booking reminders

- Featured the next vaccine on Home and Vaccines, added a booking date and a Calendar alert, and condensed historical rows behind expandable sections. Past scheduled dates remain visible for review.
- Verified child filtering, crossing a month and year boundary, the Calendar file’s 10-day alert, and one in-app booking notice per vaccine and due date. Checked both light and dark layouts from 320 pixels up. The update is available in the local preview.

### 2026-12-16 — Built the Vaccines tab and reviewed the card import

- Added child filters, record entry and editing, duplicate-safe import, and vaccination records in backups and sync. Legacy milestone restores and milestone deletion preserve vaccination records.
- Checked the editor and navigation at phone and desktop widths. A simulated two-device sync preserved the 12 test milestones and transferred the private draft's 30 entries without contacting Firebase.

### 2026-12-16 — Added password setup after Google sign-in

- Tested the iPhone Home Screen guidance, verified Google account password setup, password sign-in, and transfer of all 12 sample milestones in a browser simulation.
- The Firebase Authentication emulator confirmed that the new password opened the same verified account, including when an unverified password account already existed.

### 2026-12-16 — Added Google sign-in to the existing Ellie installation

- Added **Continue with Google** and updated the offline app cache so the installed app can pick up the sign-in option without moving addresses.
- A browser simulation kept all 12 sample records through a canceled sign-in and a failed upload, then verified all 12 records and their fields after retrying and signing in on a second device. The iPhone transfer is pending.

### 2026-12-04 — Prepared the Firebase release for Ellie’s existing address

- Sabarish confirmed that he published Ellie’s Firestore rules and approved publishing the app. The update uses the existing GitHub Pages address so the original iPhone installation can read its saved milestones and transfer them after sign-in.

### 2026-12-04 — Added Ellie’s Firebase Web configuration

- Used the Web app configuration supplied by Sabarish for the separate Ellie project. A local upgrade test displayed the configured sign-in form and retained 12 existing test records. Live sign-in and Firestore still need to be enabled and verified.

### 2026-12-04 — Switched cloud sync to Firebase

- Replaced the local Supabase prototype with Firebase Authentication and Cloud Firestore. Added [database rules](firestore.rules) and [project setup](README.md#connect-ellie-to-firebase).
- Two isolated browser profiles using the Firebase SDK and simulated cloud responses verified email verification, retaining 12 originals after a failed upload, saving all 12 exact records on retry, and receiving an edit after reconnecting. The live Firebase project and iPhone transfer are pending.
- A same-address upgrade from the published version preserved all 12 test records and reopened offline.

### 2026-12-04 — Verified recovery from a failed milestone transfer

- A 12-record test with a failed first upload kept all 12 local originals. On retry, the database and a second browser both showed the same 12 records with their original notes and repeat settings.
- This iteration used the local Supabase prototype. The current setup is documented in [Connect Ellie to Firebase](README.md#connect-ellie-to-firebase).

### 2026-12-03 — Redesigned the installable app and prepared account sync

- Reworked Home, the searchable milestone list, the editor, and Settings. Added a shortcut to complete repeating reminders and a save/share flow for backups.
- Kept the existing storage keys and backup format. Added the offline account queue and account-scoped database setup.
- Verified the layout at phone widths from 320 to 430 pixels, restored a version 1 backup, and reopened the app offline. Two isolated browser sessions against a test database verified sign-in, data migration, and syncing after reconnecting. Live sync still needs a Supabase project and deployment.

### 2026-10-02 — Chevron overflow bugfix (trail layout)
- Reported (Sabarish, screenshot): the ">" chevron still sat outside the card's right edge even after the title-wrap fix.
- Root cause: `.card__trail` laid the SOON/DUE pill and the value side-by-side in one row, sharing an 8px gap each with the chevron. With a wide value like "3y 11mo 25d", that row's content (badge + value + chevron) didn't fit inside the trail's own 46% max-width, so the chevron got pushed past the card's own right border instead of just squeezing the title.
- Fix: badge now stacks above the value (`.card__value-stack`, column layout, right-aligned) instead of sitting beside it, so the trail only needs to fit the wider of the two — not their sum. Verified at a true 390px viewport (wrapped the test page in a fixed-width iframe, since headless Chrome's `--window-size` wasn't reliably setting the viewport) — chevron now sits inside the card with margin to spare, title shows in full.
- Asset versions bumped to v15; SW cache to v15.

### 2026-10-02 — Card title truncation bugfix
- Reported (Sabarish, screenshot): "Simba Birthday" card showed as "Simba Birt…" while a near-identical card ("Hana Birthday") showed in full.
- Root cause: `.card__title` was single-line (`white-space: nowrap` + ellipsis). The trailing area's width is shared by the SOON/DUE status pill *and* the value column; when both are present together with a long value (the "age" mode's "3y 11mo 25d" format), the trail claims enough width that the title's single line has too little room and clips early. Cards without a status pill (like Hana's, in Up Next rather than Needs Attention) didn't hit this.
- Fix: `.card__title` now clamps to 2 lines (`-webkit-line-clamp: 2`) instead of 1, so a squeezed title wraps instead of truncating mid-word. Verified by seeding a local build with both items and rendering via headless Chrome at 390px width — title now shows in full / wraps cleanly, no regression on the non-squeezed card.
- Asset versions bumped to v14; SW cache to v14.

### 2026-10-02 — "Pet health" renamed to "Pets"; new baby icon
- Request (Sabarish): rename the Pet health category to Pets, and change the baby category's icon.
- Category label only; internal id (`cat`) and accent color unchanged, so existing entries aren't affected.
- Baby icon: swapped the bottle glyph for a pacifier (ring + shield + tip), filled for clarity at small sizes. Verified at both the 25px card-badge size and the 16px category-chip size before shipping — chip size is where thin-stroke icons degrade first (same lesson as the settings-gear fix).
- Asset versions bumped to v13; SW cache to v13.

### 2026-10-02 — Notifications (local-only) + persistent storage
- Request (Sabarish): make sure data is saved on the phone, and add notifications to nudge before dates.
- **Decision:** offered a fork — (A) no-backend, local-only nudges that only fire while the app is opened, vs (B) true background push, which needs a server to decide when to send and would mean dates leave the device. Sabarish chose **(A)**, keeping the "nothing is uploaded" privacy promise intact.
- Added Settings → Notifications: a button requesting `Notification.requestPermission()`, with states for enabled/paused/blocked/unsupported. When granted, each render checks items in "Needs attention" and (at most once per calendar day) shows a notification via the service worker's `showNotification`, and sets the home-screen app icon badge count via the Badging API (`navigator.setAppBadge`). Both are on-device only — no push server, no account.
- **Known limitation (told to Sabarish):** this only nudges while Ellie is open/foregrounded or briefly backgrounded with the tab alive — iOS doesn't let web apps schedule notifications for a future time while fully closed without a push server.
- Durability: added `navigator.storage.persist()` on load, asking the browser not to evict the app's `localStorage` under disk pressure. Combined with being added to the home screen (which already exempts it from Safari's 7-day inactive-data cap), this is the actual "save it on my phone" mechanism — there's still no cloud backup, so Export/Restore in Settings remains the real backup path.
- Asset versions bumped to v12; SW cache to v12.

### 2026-10-02 — Wordmark font swapped to Fredoka
- Request (Sabarish): use a different font for the app name under the logo.
- Replaced Oswald (condensed, heavy) with Fredoka (rounded, 700), a closer match to the playful mascot/Duolingo-style look than the narrow condensed wordmark. Applies to the splash screen's "ellie" wordmark (the only place the name still renders standalone — the home header shows the logo mark only).
- Asset versions bumped to v11; SW cache to v11.

### 2026-10-02 — Home logo moved beside greeting
- Feedback (Sabarish, screenshot of home): logo on the home page shouldn't have the name, and should sit to the right of the greeting.
- Home: wordmark removed; logo mark only (60px), right of the greeting, where the mascot used to be. The splash still shows logo + "ellie".
- Feedback (Sabarish, screenshot): settings gear looked broken. The curvy gear outline turned into blobs at 23px. Replaced it with a geometric 8-tooth gear (straight-sided teeth, clear gaps).

### 2026-10-01 — App logo + wordmark
- Request (Sabarish, with reference images): a logo like the reference "elephant" mark in green, with the app name below it.
- Mark: an elephant formed by white cuts through a rounded square (head with eye dot, trunk step-down, leg gap), recreated as SVG in feather green (`--tint`). Wordmark: "milestones" in lowercase Oswald 700 (closest free match to the reference's condensed heavy type).
- Placement (his choice): home-screen app icon (mark only, green on white; maskable variant padded), top of the home page (centered logo + name, replacing the header mascot), and a ~0.9s launch splash that fades into the app. The mascot stays only in the empty states.
- Note: the reference is an existing third-party logo. Fine for a personal app; would need an original design before any public or commercial release.
- Service worker cache bumped to v7.
- Deploy bug found while verifying: GitHub Pages lets browsers cache CSS/JS for 10 minutes, so the new HTML loaded with the old app.js, which crashed on the removed mascot element and left the page blank. Fix: version query on asset URLs (`?v=N`, bump with each release) and a `no-cache` service-worker fetch so it always checks the server. SW cache to v8.

### 2026-10-01 — Mascot v2 + removed from Settings
- Feedback (Sabarish): v1 mascot "not nice," asked for a better version, and to remove it from Settings.
- Mascot v2: flat head replaced with a full-body sitting elephant: rounded body with lighter belly, feet with toenails, tail, full ears with pink insides, head highlight, hair tuft, outlined trunk curling up, larger eyes with highlights, brows, cheeks, smile. Adds `--mascot-light`. Home size bumped 66→76px.
- Removed from the Settings sheet; now appears only in the home greeting and the empty states.
- Still a coded placeholder. Open: swap for Figma artwork if desired.

### 2026-10-01 — Mascot, greeting, more metrics, Settings
- Request: more home metrics; a welcome greeting; a Settings page (name + backup/restore + clear data + appearance); and "a mascot for the app that appears visually throughout."
- **Mascot — "Milo" the elephant** (v1): chosen for the "an elephant never forgets" association (fits a reminder app) and because it doesn't clash with the existing cat/paw category icon. Flat hand-coded SVG in brand green via CSS vars (`--mascot`/`--mascot-dark`) so it theme-adapts. Appears in the home greeting header, both empty states, and the Settings header. *Open:* v1 is a coded placeholder — Sabarish may replace it with his own Figma artwork (swap the `MASCOT` SVG string). App launcher icon not yet changed to Milo.
- **Greeting:** home hero now shows a time-of-day greeting + name ("Good morning, Sabarish") with the date beneath; app name "Milestones" moves to the collapsed top bar.
- **More metrics** on the dashboard Overview: Tracked, Need attention (when >0), Next event (days to soonest), Next 31 days, plus the featured baby age and anniversary years.
- **Settings** (gear in the top-right, opens as a bottom sheet — not a third tab, to avoid colliding with the compose button): name field (drives greeting, saves live); Appearance Auto/Light/Dark (overrides system via `data-theme`, updates the status-bar `theme-color`); Export backup (downloads JSON) and Restore (file import with validation + confirm); Delete all milestones (keeps name/prefs). Settings stored under `milestones.settings`.
- Service worker cache bumped to v4.

### 2026-10-01 — Dashboard landing + bottom tab bar
- Request: "I need a dashboard view on landing and then this current view should come." Confirmed scope: dashboard shows **Up next** + **Needs attention** + overview content; navigation via a **bottom tab bar** (Home / All).
- Added two views switched by a fixed bottom tab bar (Home = dashboard, All = the existing filtered list). Home is the landing view.
- **Dashboard content:**
  - *Needs attention* — overdue + due-soon items (reuses `computeView` state `due`/`soon`); section hides when empty.
  - *Up next* — the 3 soonest upcoming items not already flagged (positive, finite `sortKey`).
  - *Overview* — stat tiles: total tracked, plus featured baby age and anniversary years when present.
- Moved the compose button from centered to bottom-right so it clears the tab bar; tab bar respects `safe-area-inset-bottom`. Service worker cache bumped to v3.
- Existing list view, date math, and add/edit sheet left unchanged — the list is now reached via the "All" tab.

### 2026-10-01 — Mobile layout bugfix
- Reported broken on iPhone Safari (overflowing/clipped). Cause: Duolingo rewrite made card title/sub inline `<span>`s, so `overflow:hidden`/`text-overflow:ellipsis` didn't apply → text overflowed the card → horizontal page overflow (clipped title, displaced elements). Hidden on desktop by the 700px width.
- Fix: card title/sub to `display:block` (truncate properly), value column stacks on one line, `body { overflow-x:hidden }` guard. Deployed to GitHub Pages.

### 2026-09-30 — v0.4 Duolingo-style theme
- Feedback: v0.3 muted palette read as dull; wanted a bright, playful Duolingo look.
- Palette → Duolingo: feather-green (#58cc02) primary with darker "shelf" green, white background (dark = #131f24), category colors orange / cardinal-red / green / macaw-blue / beetle-purple.
- Typography → Nunito (Google Fonts, closest free match to Duolingo's Feather), weights 700–900 throughout.
- Chunky "3D" components: cards + chips + filter pills have 2px borders with a thicker bottom edge; compose button and Save button have solid offset "shelf" shadows and press down on tap. Value/label/badges set in bold uppercase.
- Note: Nunito loads from Google Fonts (won't be cached offline by the same-origin SW; falls back to system font offline).

### 2026-09-30 — v0.3 muted "premium editorial" palette
- Feedback: v0.2's Apple system colors read as bright/fluorescent; wanted elegant, premium.
- Replaced saturated system palette with a muted editorial one: warm paper backgrounds (#f4f1ec / warm-charcoal #161410 dark), soft near-black ink label instead of pure black, clay/bronze accent (#9c6a4c) instead of electric blue.
- Category colors desaturated to earth tones: camel, dusty rose, sage, muted slate-blue, mauve. Overdue/soon changed to muted brick/amber.
- Removed the colored "glow" drop-shadows on icon badges and compose button (a main source of the fluorescent feel) → soft neutral shadows.
- App icon + PWA theme-color/status-bar retinted to clay-on-cream to match.

### 2026-09-30 — v0.2 iOS-grade visual pass
- Feedback: v0.1 looked basic; wanted Apple-app polish (Journal-like), pixel-perfect.
- Rebuilt UI to iOS conventions: collapsing large-title nav with frosted `backdrop-filter` material + hairline on scroll; SF Pro type scale (34/17/15/13); Apple system color palette (systemGroupedBackground, label/secondaryLabel tiers, separators) for light + dark.
- Cards → grouped-list aesthetic with Settings-style tinted rounded-square icon badges (custom SF-Symbol-style SVG glyphs per category: bottle, heart, paw, people, calendar), trailing value + state badge + chevron.
- Add/Edit → iOS grouped inset form (sections with uppercase headers, hairline-separated rows, native date pill, segmented-style category/mode chips with checkmarks), presented as a spring-animated bottom sheet with grabber.
- Journal-style centered circular compose button (system-blue tint).
- Switched service worker from cache-first to network-first (fresh when online, still offline-capable) so updates aren't masked by stale cache; bumped cache to v2.

### 2026-09-30 — v0.1 initial build
- Mobile-first single-page app: header + category filter chips + card list + bottom-sheet add/edit form + FAB.
- Warm light/dark palette, safe-area insets, calendar/check app icon (orange gradient) generated at 180/192/512 + maskable.
- Offline via service worker (app-shell cache); installable via web manifest.
- Date math is calendar-aware (month/leap-day clamping) and unit-tested against known cases — all pass.
- Seeds two example entries (wedding, cat deworming) on first run so the app isn't blank.
