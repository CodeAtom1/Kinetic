# Kinetic

A personal health tracker that runs as a web app (PWA) on your iPhone. Data stays on the phone.

- Milestone 1: tabs, themes and saved settings.
- Milestone 2: gym logging. Routines (six preset ones that you can edit, clone or delete), 126 exercises with how-to pages and a search screen, a workout
  screen with a tick per set and a rest timer, past workouts, and backup export and import.
- Milestone 3: body and goals. Height, weight, age and activity, BMI, a daily calorie and macro target,
  a weight log with a trend, and your own background picture. Backups include all of it; backups made
  before this milestone still import.
- Milestone 4: food. A daily diary (breakfast, lunch, snack, dinner) with calories and macros against your
  target, 250 vegetarian dishes and ingredients with katori, bowl, piece or gram servings, your own dishes, recent dishes,
  saved meals, "same as the day before", and an online search for packaged foods. Seven saved meals from the
  owner's recipes come ready: written amounts are kept, missing ones are typical amounts.
- Milestone 5: yoga. 31 poses, three starter sessions that you can edit, clone or delete, a guided timer that
  counts down every hold and side, notes, past sessions, and a card on Today. The how-to steps were written
  by AI and have **not been checked by a yoga teacher**.
- Milestone 6: the Today dashboard. Calories by meal with macro bars, gym and yoga tiles, the weight trend,
  and a week row (Monday first). Tap a day to see everything logged on it, or step back to earlier weeks.

**Dish values are estimates** for typical home cooking, written by AI and not lab-measured. Recipes vary a lot.
Open a dish and use "Edit this dish" to correct it.

The calorie target uses the Mifflin–St Jeor formula with an activity factor and your weekly pace. It is
a general estimate, not medical advice. It will not go below 1,200 kcal (female) or 1,500 kcal (male),
and gives no estimate under age 18.

How-to text for five exercises comes from the approved mockups. The rest was written by AI and has
**not been checked by a trainer**. The app says so on those pages.

## Run it on Ubuntu

You need Node 20.19+ or 22.12+. The Node in Ubuntu's own packages is often older;
[nvm](https://github.com/nvm-sh/nvm) installs a current one (`nvm install 22`).

```bash
npm install
npm run dev        # http://localhost:5173, reloads as you edit
npm test
npm run phone      # type-check, build and serve the installable app on port 4173
```

## Open it on your iPhone

The app needs HTTPS to work offline, so you make your own certificate once.
The iPhone and the computer must be on the same Wi-Fi.

**1. Make the certificate (Ubuntu, in this folder)**

```bash
sudo apt install mkcert libnss3-tools avahi-daemon
mkcert -install
mkdir -p certs
mkcert -cert-file certs/cert.pem -key-file certs/key.pem "$(hostname).local" localhost 127.0.0.1
```

**2. Send the root certificate to the iPhone**

Serve a folder that holds only the public certificate (if ufw is on, first run `sudo ufw allow 8000/tcp`,
and `sudo ufw delete allow 8000/tcp` when done):

```bash
mkdir -p /tmp/kinetic-ca && cp "$(mkcert -CAROOT)/rootCA.pem" /tmp/kinetic-ca/
python3 -m http.server 8000 --directory /tmp/kinetic-ca
```

In Safari on the iPhone open `http://YOUR-HOSTNAME.local:8000/rootCA.pem` and tap **Allow**. Then:

1. Settings → General → VPN & Device Management → the downloaded profile → **Install**.
2. Settings → General → About → Certificate Trust Settings → turn the mkcert certificate **on**.

Stop the Python server with Ctrl+C.

> Never share or serve `rootCA-key.pem`. Whoever has it can impersonate any website to your iPhone.
> Do not point the Python server at the `mkcert -CAROOT` folder itself, because the key is in it.

**3. Run and install**

```bash
sudo ufw allow 4173/tcp    # only if the ufw firewall is on
npm run phone
```

On the iPhone open `https://YOUR-HOSTNAME.local:4173` in **Safari**, then Share → **Add to Home Screen**.
Open it once from the Home Screen while the computer is still serving. After that it also opens offline.

To get an update, run `git pull`, `npm install` and `npm run phone`, open the app, then close and
reopen it. Saved data stays.

**Keep the same address.** Saved data belongs to the exact address (`https`, host name and port).
If you rename the computer or change the port, the app starts empty. Deleting the Home Screen
icon can also delete its data, so use **Me → Export backup** now and then and keep the file in Files
or iCloud Drive. **Import backup** replaces everything in the app with the file.

The rest timer beep does not sound when the iPhone is on silent or locked. The countdown stays right.

## Folders

| Path | What is in it |
| --- | --- |
| `src/core` | Business logic in plain TypeScript. No React and no browser APIs. |
| `src/platform/web` | Browser-only code, such as IndexedDB storage. |
| `src/ui` | React screens, components and styles. |
| `public` | Icons and theme photos. |

For React Native + Expo later: keep `src/core`, write a new `KeyValueStore`
(see `src/core/storage`), and rebuild `src/ui`.

`npm run typecheck` checks `src/core` without browser types, and a test stops it from importing packages.

## Online food search

Only when you tap "Search packaged foods online", the app sends the words you typed to
[Open Food Facts](https://openfoodfacts.org) (data under the ODbL, entered by volunteers, so check the packet).
It needs internet and no key. The service limits how often you can search. A product you log is kept on the
phone. Products marked as non-vegetarian there are hidden, but that marking can be missing or wrong.

## API keys

None are needed yet. See `.env.example`. Real keys go in `.env.local`, which git ignores.
A `VITE_` value is visible to anyone who can open the app, so secret keys will need a small server.

## Photo credits

Theme photos are from Unsplash: Mindaugas Vitkus (Indigo), Salman Sidheek (Midnight),
Fethi Benattallah (Ocean), Vincent Guth (Aurora), Shane Stagner (Crimson Gold),
Adam Neumann (Star Shield), Christopher Campbell (Web Red), naraa .in.ub (Night Knight),
Oskar Kadaksoo (Jade Rage).

Exercise photos are from Pexels. Each photographer is named under the photo on the exercise's page.
Exercise drawings are from [Everkinetic](https://github.com/everkinetic/data),
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); see `public/exercises/drawings/LICENSE.txt`.

Yoga pictures are openly licensed (CC0, public domain, CC BY, CC BY-SA, and one MIT drawing). Each is
credited in the app under the picture; see `public/yoga/LICENSE.txt`. The photo credits come from the
[Yoga Visualizer](https://github.com/sokareem/yoga-visualizer) project and the two drawings' CC0 licence
from [Yoga API](https://github.com/alexcumplido/yoga-api); neither was rechecked at the original source.
