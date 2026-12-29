# Rounds 1.4.0

A study game for the BCSE and NAVLE, made for Luisa. Created by Chris.

- **Outbreak**: an island survival match against real pathogens.
- **Stockroom**: a shelf-matching game with real clinic supplies and patient requests. Shelves ride past on belts, padlocks open after a number of matches, dispensers hand out one item at a time and columns drop as they are cleared. Quick matches build combos and stars. Every match opens a fact with a missing word: the game waits until it is filled in, and a quick right answer adds 5 seconds. Missed facts come back first.
- **Treatment room**: 23 surgeries, medications, emergencies and diagnoses. Put the steps in order, then do the hands-on part: scrub, cut, stitch, draw up doses, place catheters, give compressions and count heartbeats.

Everything can be played in English or Spanish. It runs in a browser, installs on an iPhone and works offline.

## Put it online with GitHub Pages

1. On github.com, make a new **public** repository called `rounds`.
2. Choose **uploading an existing file**, then drag in everything from this folder, including the `docs` folder. Commit.
3. Open **Settings → Pages**. Under Branch, pick `main` and `/docs`, then Save.
4. After a minute or two the game is at `https://YOUR-USERNAME.github.io/rounds/`.

A public repository means anyone with the address can open the game. No personal progress is ever uploaded.

## Put it on an iPhone

1. Open that address in Safari.
2. Tap Share, then **Add to Home Screen**, then **Add**.
3. Open Rounds from its icon. After the first load it works without a connection.

Progress is stored on the phone. **Me → Back up progress** gives a code that moves it to another device.
Progress made in Safari and progress in the Home Screen app are separate, so install it first and then play.

## For developers

`docs/` is the finished site. `src/` is the source.

    npm install
    node tools/build.mjs        # writes docs/
    node tools/check-data.mjs   # checks every question, the Spanish and the procedures
    node tools/sort-test.mjs    # proves the Stockroom levels can be cleared
    node tools/sim-test.mjs 8   # plays Outbreak matches without a screen

`tools/play_*.py` are bots that play each game in a browser.

The version number is `VERSION` in `src/store.js` and shows at the bottom of the Me tab.
