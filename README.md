# CHROMA — Restore the Spirit of Holi

![CHROMA social preview](assets/social-preview.png)

**Mix gulal. Restore the rangoli. Rediscover the joy of Holi.**

CHROMA is an original, single-player 2D browser puzzle game created for the **Round 2 Festival-Based Game Development Challenge** organized by Team Unstop Igniters Club, SRM University-AP, on 27 December 2026.

**[Play CHROMA live](https://chroma-holi.vercel.app/)** · [Gameplay](#gameplay) · [Local setup](#local-setup) · [Architecture](#system-architecture) · [Tests](#testing)

## Concept and objective

Holi, the Indian festival of colours, celebrates joy, renewal, togetherness and the arrival of spring. This game interprets the festival through colourful gulal (powder) and rangoli-inspired petal patterns. In a fictional village, five courtyards have lost their colours. A wandering spark must gather pigment, blend it correctly and restore every faded petal.

Unlike a conventional matching game, CHROMA turns colour mixing into a **resource-and-route planning puzzle**. A pigment stays in the player's pouch until a matching petal is restored or a cleansing spring washes it away. Consequently, the order of collecting colours, the order of restoring petals, and the route taken across the map all matter.

## Gameplay

1. Move the golden spark through the courtyard.
2. Visit reusable red (R), yellow (Y) and blue (B) powder wells.
3. Combine pigments automatically in the pouch.
4. Step on a rangoli petal only when the pouch holds its exact requested colour.
5. The restored petal opens as a path and consumes the mixture.
6. Restore every petal before the move budget runs out.

| Pigment combination | Result |
| --- | --- |
| Red + Yellow | Orange (O) |
| Red + Blue | Purple (P) |
| Yellow + Blue | Green (G) |
| Red + Yellow + Blue | Muddy mix — wash it away or undo |

Primary-colour petals require just the single matching pigment. A wash fountain clears the pouch; revisiting the same pigment does not duplicate it. A blocked wall or mismatched petal does not consume a move. Coloured footprints show the path you have travelled.

### Controls

| Action | Desktop | Touch / pointer |
| --- | --- | --- |
| Move | Arrow keys / WASD | Tap an adjacent tile or use direction buttons |
| Undo | Z | Undo button |
| Hint | H | Hint button |
| Restart | R | Restart button |
| Choose a chapter | Chapter navigation | Tap a chapter |
| Help / sound | Header buttons | Header buttons |

Hints use the same rules as actual gameplay and select the first step of the shortest remaining solution. If there is no solution from the current state, the game suggests undoing or restarting.

### Five handcrafted levels

| Chapter | Mechanic | Petals | Optimal moves | Move budget |
| --- | --- | ---: | ---: | ---: |
| The First Bloom | Introduces orange mixing | 1 | 9 | 21 |
| A Garden of Colour | Green and purple routes | 2 | 20 | 35 |
| The Cleansing Spring | Wash away unwanted mixtures | 3 | 26 | 44 |
| Crossroads of Joy | Plan multi-petal restoration | 3 | 34 | 55 |
| The Grand Rangoli | Combine primary and secondary colours | 5 | 45 | 69 |

Each chapter awards one to three stars. Three stars require a route within three moves of the shortest possible route; two stars require within nine moves; all other successful routes earn one star. Best ratings and move counts are stored locally. Any chapter is selectable, making the full game easy for evaluators to explore.

## Screenshots

### Colour mixing in action

![The first courtyard with mixed orange gulal in the pouch ready to restore the orange petal](docs/gameplay.jpg)

### The final challenge

![The grand rangoli courtyard with five petal objectives](docs/grand-rangoli.jpg)

### Festival restored

![Live final completion dialog with three stars awarded](docs/finale.jpg)

## Features

- Five original 9×7 tile-map puzzles of increasing difficulty.
- Colourful rangoli targets and an automatically mixing gulal pouch.
- Route planning, exact-colour gates, reusable powder wells and cleansing springs.
- Shortest-route hints powered by breadth-first search.
- Undo, restart, move budgets, star-based scoring and chapter navigation.
- Browser-local progress with no server, registration or personal information required.
- Keyboard and touch input, visible focus indicators, colour-letter labels and reduced-motion support.
- Responsive interface, custom rangoli-inspired graphics, powder burst effects and optional procedural sound effects.
- Original social preview and metadata for professional sharing.

## Technology stack

- **HTML5** — semantic page structure, dialogs and accessible tile buttons.
- **CSS3** — responsive grid layout, original visual styling, gradients and animation.
- **Modern JavaScript (ES modules)** — deterministic engine, game UI and levels.
- **Web Audio API** — optional short, non-musical procedural effects.
- **LocalStorage** — best scores and audio preference.
- **Node.js** — dependency-free local server and built-in test runner.
- **Vercel** — public static production deployment.
- **GitHub** — version control and project documentation.

A dependency-free architecture was selected for the timed competition to avoid installation and build bottlenecks and ensure immediate public playability.

## System architecture

The UI and the solver call the same pure transition function. Puzzle state consists of the player's tile index, a three-bit pigment mask, a bitset of restored petals and the move count.

```mermaid
flowchart TD
  A[Keyboard or touch input] --> B[UI controller]
  B --> C[Pure transition engine]
  D[Level map] --> C
  C --> E[Validated game state]
  E --> F[Board and pouch renderer]
  E --> G[Completion and star rating]
  G --> H[LocalStorage best scores]
  B --> I[Breadth-first hint solver]
  I --> C
  I --> F
```

### Colour representation and hint algorithm

The red, yellow and blue pigments use bit values 1, 2 and 4. Mixing uses a bitwise OR: red | yellow = 3 (orange), red | blue = 5 (purple), yellow | blue = 6 (green). A value of 7 indicates a muddy mixture. Each petal has a required mask; exact equality is needed to restore it.

Breadth-first search explores reachable combinations of player position, pigment mask, and restored-petal bitset. All valid moves have unit cost, so the first goal discovered is a shortest solution. Previously visited states are deduplicated. With N walkable tiles and T targets, the upper state-space bound is O(N × 8 × 2^T); this is small for these handcrafted levels.

### Project structure

```text
chroma-holi/
├── assets/
│   ├── favicon.png
│   └── social-preview.png
├── docs/
│   ├── gameplay.jpg
│   ├── grand-rangoli.jpg
│   └── finale.jpg
├── scripts/
│   ├── make-art.py       # Optional original artwork generator
│   └── serve.mjs         # Local static server
├── src/
│   ├── app.js            # UI, input, progress and rendering
│   ├── engine.js         # Pure rules, rating and BFS solver
│   ├── levels.js         # Five original tile maps
│   └── sfx.js            # Procedural audio effects
├── tests/
│   └── engine.test.js    # Automated unit and solvability tests
├── index.html
├── styles.css
├── package.json
├── vercel.json
├── LICENSE
└── README.md
```

## Local setup

Prerequisites: Node.js 18 or later and a modern browser. No third-party packages or API keys are needed.

```bash
git clone https://github.com/dvijdhake01/chroma-holi.git
cd chroma-holi
npm start
```

Open **http://localhost:4173**. Start in another terminal with `npm test` to run the checks. Do not open the HTML directly as a local file: ES modules should be served over HTTP.

For deployment, the playable files can be hosted on any static host. On Vercel, the framework preset is Other, with no build or install command and the repository root as output.

## Testing

```bash
npm test
```

The nine automated tests verify all five levels have valid solutions; blocked movement and diagonals are rejected; exact pigment combinations restore petals; wrong colours cannot open them; and washing and duplicate pigment rules behave correctly.

Manual live-browser testing on the production link completed all five chapters, verified hint, undo, help, colour mixing, progression, scoring and persistence across reload. A responsive layout and mobile direction controls are included; physical mobile-device testing has not been performed.

## Originality, credits and references

- Original concept, game mechanics, tile maps, logic, interface, CSS rangoli artwork and artwork composition for CHROMA.
- No external game templates, existing game levels, commercial audio recordings, or downloaded sprite packs.
- CSS uses system fonts. The optional social-art generator uses locally available Playfair Display and DejaVu Sans fonts; no font files are distributed in this project.
- Sound effects are generated locally from filtered noise; there is no copyrighted soundtrack.
- AI-assisted code, documentation and design using ChatGPT/Codex, as allowed by the challenge rules.
- Festival inspiration: the cultural practice of celebrating Holi with coloured gulal and festive floor patterns. The village and gameplay are fictional.
- Technology references: [MDN Web APIs](https://developer.mozilla.org/en-US/docs/Web/API), [Node.js test runner](https://nodejs.org/api/test.html), [Vercel deployments](https://vercel.com/docs/deployments).

## Author and license

**Dvij Dhake** — Second-year B.Tech Computer Engineering student, Trinity College of Engineering and Research, Pune.

[GitHub](https://github.com/dvijdhake01) · [Portfolio](https://dvijdhake01.github.io/)

Released under the [MIT License](LICENSE).
