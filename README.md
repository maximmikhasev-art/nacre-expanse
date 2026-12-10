# The Nacre Expanse

A turn-based space strategy game for desktop browsers and iPad. [Play the game](https://maximmikhasev-art.github.io/nacre-expanse/).

## Save your campaign

The game autosaves on the current device. To continue on another device, open **Game and saves → Cloud saves**, create a sync code and save to a slot. On the second device, choose **Cloud saves**, paste the code, and load that slot. Use **Save to cloud** before switching devices. Keep the sync code private.

The **Save and load** panel also supports three local slots and JSON export and import. Existing campaign exports can be imported into this edition.

## Build and run

GitHub Pages serves `index.html` and `assets/` from the repository root. Source files are in `src/`. Rebuild with Python 3 and Node.js, then serve the directory locally.

```sh
python3 build.py
python3 -m http.server 8000
```

Open `http://localhost:8000/` to play locally. Cloud storage runs as a separate service at `https://nacre-expanse-saves.animatedbasil32.chatgpt.site`. The published game connects to that service from its GitHub Pages origin.

## Tests

```sh
node qa/refitEngine27.cjs index.html
node qa/stress.cjs index.html --quick
```

The refit tests exercise ship orders and save restoration. The campaign suite checks the game engine across galaxy configurations. The optional `qa/ipad28.cjs` script uses Playwright for desktop and tablet browser tests.
