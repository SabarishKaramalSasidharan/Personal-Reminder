# Ellie

Ellie tracks birthdays, anniversaries, and recurring reminders. It works offline after the first visit and can be installed from the browser.

[Open Ellie](https://sabarishkaramalsasidharan.github.io/Personal-Reminder/)

## Install on your phone

1. Open the published link on your phone.
2. **iPhone** — In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered and tap Add.
3. **Android** — In Chrome, open the menu and choose Install or Add to Home screen. Confirm, then open Ellie from the home screen.

Update Ellie at the same address and keep using the same home-screen icon to retain its existing on-device data. To move to another address or device, open the original app and select **Settings → Save or share backup** (called **Export backup** in older versions). Restore the JSON file in the new app via **Settings → Restore from backup**.

## Use account sync

1. In the original iPhone app, use **Settings → Save or share backup** and save the file in Files. Keep the current home-screen app installed.
2. In **Settings → Account & sync**, sign in with your Ellie email and password. For a new email account, tap **Create account**, open the verification link, then return to Ellie and tap **I verified my email**. You can also set up your Ellie password using Google on your computer.
3. Choose **Move milestones from this device**. Ellie keeps the original list on the phone until the account confirms the transferred records. Check the confirmation and the count under **Account & sync**.
4. Sign in to the same account in Ellie on another device and confirm that its **Milestones** tab shows the same list and count.

If Ellie opens with an empty list before sign-in, use **Settings → Restore from backup** with the file saved in step 1. Then sign in and move the restored milestones to your account.

To set up your iPhone using Google, open the published Ellie link in your computer’s browser. Choose **Continue with Google** in **Settings → Account & sync**, then **Set Ellie password** and **Save password**. On the iPhone, sign out of any pending verification session, sign in with your Google email address and the Ellie password you just saved, then transfer the milestones from the original Home Screen app.

Changes are stored on the phone first. Ellie syncs when it opens, when it reconnects, and about every 20 seconds while open. If two phones change the same milestone, the newest edit timestamp wins. Appearance and your greeting name are set per device. Backups can still be saved separately. Restoring a backup while signed in adds its milestones and updates matching entries. Restoring while signed out replaces the local list.

## Track vaccinations

Open **Vaccines** and tap **Add** to record a dose or visit. Enter the child and card color, then use **Scheduled**, **Given**, or **Check card** to track the entry. Enter the due date from the card or clinic and the date given when you have it. Tap a child's name to filter the list.

**Next vaccine** uses scheduled due dates and booked appointments. A record with an active planning target stays in the schedule. Other past dates are shown for review. Ellie checks for booking reminders when you open it with notifications enabled. To get an alert while Ellie is closed, use **Save Calendar alert**, then add the downloaded event to your calendar. The alert is 10 days before the recorded due date at 9 a.m. local time. Update the Calendar event if the due date changes.

Open a record to set a seven-day planning target or add the appointment date confirmed by the clinic. After the vaccination, choose **Mark as done** from the schedule, enter the actual date and any details from the card, and tap **Confirm given**. The timeline groups confirmed records by the actual date given. Booked appointments and due dates stay in the schedule until you confirm the dose.

Use **Import records** for an Ellie vaccination records file. Import adds new entries and preserves edits to records already imported. Vaccinations use the same account sync and backup as milestones.

## Connect Ellie to Firebase

1. Create a separate project in the [Firebase console](https://console.firebase.google.com/) and register Ellie as a Web app under **Project settings → Your apps**.
2. Under **Authentication → Sign-in method**, enable **Email/Password** and **Google**. Under **Authentication → Settings → Authorized domains**, add the hostname of the published app (`sabarishkaramalsasidharan.github.io` for Ellie).
3. Create the default **Cloud Firestore** database in **Production mode**. Open its **Rules** tab, paste [firestore.rules](firestore.rules), and publish the rules. They allow access to milestones only by the matching user ID with a verified email address.
4. Copy the Web app's `firebaseConfig` from Project settings into [sync-config.js](sync-config.js) and publish Ellie at its existing address. The app uses browser configuration from the Web app registration.

Ellie uses vanilla HTML, CSS, and JavaScript. The Firebase browser SDK is served with the offline app shell. To rebuild it, install `firebase@13.4.0` and `esbuild@0.28.2` locally, then run:

```sh
npx esbuild vendor/firebase-browser.mjs --bundle --platform=browser --format=iife \
  --global-name=EllieFirebase --minify --legal-comments=eof \
  --target=safari15.4,chrome100,firefox100 --outfile=vendor/firebase-browser.min.js
```
