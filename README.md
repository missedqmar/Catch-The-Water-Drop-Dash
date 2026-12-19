# Scoot for Water: Drop Dash

Catch yellow water cans with a cart and fill a well before time runs out. The game unlocks a badge and a short fact about clean water access at 25%, 50%, and 75%.

## Play locally

Open `index.html` in a browser, or run `python -m http.server 8000` from this directory and visit [localhost:8000](http://localhost:8000). Bootstrap and Poppins load from CDNs. The game runs in plain JavaScript without a build step.

Move with **A/D** or the **left and right arrow keys**, drag the cart, or tap a falling can. Every fifth consecutive catch gives a bonus. A miss or a black hazard breaks your streak. Reset the round to switch difficulty mid-game.

| Mode | Time | Water needed | Water per can |
| --- | ---: | ---: | ---: |
| Easy | 90 s | 90 | 6 |
| Normal | 60 s | 100 | 5 |
| Hard | 45 s | 120 | 4 |

The game tracks water in whole units and displays the percentage of each mode’s goal. The best streak, best fill per mode, and mute setting are saved in the current browser when local storage is available.

## Browser checks

The optional tests use Node.js 22 or newer and Playwright. From the repository root, run

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node --test tests/game.test.js
```

The tests run in isolated Chromium pages with a controlled clock. They cover duplicate taps, cart alignment, pausing, difficulty selection, progress, and replay.
