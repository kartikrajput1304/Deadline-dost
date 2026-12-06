# Deadline Dost: installable web app (PWA)

A phone-installable web app for Class 12 Science students. It lists 62 entrance and government exams, lets students follow the exams they care about, and sends phone notifications when you post a new date.

## What's in the `pwa` folder (upload only this folder)

| File | What it does |
|---|---|
| `index.html` | The app: exam list, calendar, alerts, install button, admin tool |
| `data.js` | Built-in exam data: eligibility, ratings and 2026–27 dates |
| `updates.json` | **The file you edit** to announce new or changed dates |
| `_headers` | Tells Netlify the right file types and not to cache the update feed |
| `manifest.webmanifest` | App name, icon and colours, so phones can install it |
| `sw.js` | Service worker: offline support, background date checks, notification clicks |
| `icons/` | App icons (512, 192 and 180 px) |

## 1. Put it online (one time, free)

A PWA needs an `https://` address. Pick one of these options. Each is free, and you need your own account with that service.

**Option A: Netlify Drop (easiest, no tools)**
1. Go to https://app.netlify.com/drop and sign in.
2. Drag this whole `pwa` folder onto the page.
3. You get a link like `https://something.netlify.app`. Rename it in Site settings.

**Option B: Firebase Hosting (best if you'll add real push notifications later)**
1. Install Node.js, then run `npm install -g firebase-tools` and `firebase login`.
2. In this folder, run `firebase init hosting`. Use `.` as the public directory and answer **No** to "single-page app".
3. Run `firebase deploy`. You get a link like `https://your-app.web.app`.

**Option C: GitHub Pages.** Push this folder to a repository, then turn on Pages under Settings → Pages.

## 2. How students install it

- **Android (Chrome):** open the link and tap **Install app**, or use the menu: ⋮ → Install app.
- **iPhone (Safari):** open the link, then Share → **Add to Home Screen**. Notifications on iPhone need iOS 16.4 or later, and only work when the app is opened from the home screen.
- In the app, tap **Turn on notifications**, then **Follow** the exams you want.

## 3. How you announce a new date

1. Open your app link with `?admin` added, for example `https://deadlinedost.netlify.app/?admin#admin`.
2. Fill in the form: exam, which date, dates, the text students see, and how sure it is (Official, Reported or Expected).
3. Tap **Add to updates.json**, then **Copy updates.json**.
4. Replace `updates.json` in this folder with the copied text and deploy again. For Netlify, drag the folder again. For Firebase, run `firebase deploy`.

Followers get the notification:
- when they open the app, or bring it back to the screen
- every 30 minutes while it's open
- in the background a few times a day, on installed Android apps where Chrome allows it

The `?admin` page only builds the text for the file. It can't change anything online by itself. Only someone who can deploy the website can publish updates.

## 4. When you change the app itself

If you edit `index.html`, `data.js` or the icons, change `VERSION` at the top of `sw.js`, for example `ea-v1` to `ea-v2`. Phones then download the new files instead of keeping the old ones. You don't need to change it when you only edit `updates.json`.

## 5. Test on this computer

Run this from this folder, then open http://localhost:8781:

```
python -m http.server 8781
```

## Limits of this version

- **No instant notifications when the app is closed.** Notifications arrive when the app checks for updates, as described in step 3. Instant push to closed apps, including on iPhone, needs a push server such as Firebase Cloud Messaging. `sw.js` already has the `push` handler ready for that next step.
- **Followed exams are saved on each phone only.** There are no accounts, so clearing browser data resets them.
- **Dates are updated by hand.** Automatic checking of official websites is phase 2 of the plan.
