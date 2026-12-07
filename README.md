# Penalty Heroes

Penalty Heroes is a football-school penalty shootout built for phones, tablets and computers. Pick one of ten famous football heroes or build your own, play as the **striker**, the **goalie**, or **alternate roles**, choose a stadium, and pick **Mixed**, **Maths** or **Spelling** questions before kick-off. Get it right and you unlock a six-zone aiming guide: flick or tap where to shoot or dive. Get it wrong, or let the ten-second clock run out, and the other side wins the round. Win the best-of-five shootout and put your name on the global board.

**Play the live game:** https://45c9cb70d934ff39.c5l2ubnmx35l.opentunnel.xyz

## Highlights

- Ten playable football heroes with unique kits, hair, numbers and traits.
- Three ways to play: take every penalty as a striker, guard every net as a goalie, or play **Alternate** and swap roles each round.
- **Two-hero squad:** in Alternate mode, pick a different hero for striker rounds and goalie rounds.
- Four stadiums with their own skies, crowds and weather quirks, including a rainy, windy riverside ground.
- Build a custom player with your own name, skin, hair, kit and shirt number.
- Best-of-five shootout. Three or more correct answers wins.
- **Arcade hub** with Cup, Daily Challenge, Trick Shots, Friend Duel, Rival Keepers, Weekly League, Achievements, Style & Emotes and the Two-Hero Squad builder.
- Cup tournament with quarter-final, semi-final and final, trophies and a Golden Gear unlock.
- **Daily Challenge** with seeded questions, a seven-day streak calendar and scaling coin rewards.
- **Trick Shots:** a five-target aim-only challenge with perfect-round rewards and a personal best.
- **Friend Duel:** pass-and-play local two-player shootout, with a hand-off screen and a winner by score then answer speed.
- **Rival Keepers:** beat a ladder of five rival keepers, earn rewards and unlock the next challenge.
- **Weekly League:** weekly table, divisions, a weekly participation bonus and Monday UTC reset.
- **Hero XP, levels and unlockable celebrations**, plus an achievement board that pays coins automatically.
- **Shareable score cards** generated in the browser, with download and native share support.
- **Dynamic commentary and stadium chants**, with a commentary toggle in the Arcade.
- Earn coins, buy special boots and gloves, and grow answer streaks for power-up cards.
- Defender walls, SCOUT target hints and +10 trick-shot goal zones add extra decisions to every aim.
- Choose **Mixed**, **Maths** or **Spelling** question modes before kick-off. Every round has three answers and a ten-second countdown.
- Correct answers open a six-zone aiming guide for a flick or tap, followed by a goal or save animation with crowd noise, net ripple, confetti and a scoreboard.
- Procedural stadium artwork drawn on canvas: floodlights, crowd, advertising boards, net, pitch and players.
- Synthesised WebAudio sound effects, music and stadium-specific chant patterns, with no audio downloads.
- Live commentary ticker with optional browser speech, and a stored on/off preference.
- SQLite leaderboard with all-time and weekly views, protected name validation and rate limits.
- Works offline for play; scores queue and retry when the leaderboard is unreachable.

## Heroes

| Hero | Country | Number | Trait | Preferred side |
| --- | --- | --- | --- | --- |
| Ronaldo | Portugal | 7 | Rocket Strike | Striker |
| Messi | Argentina | 10 | Magic Left Foot | Striker |
| Alisson | Brazil | 1 | Safe Hands | Goalkeeper |
| Kane | England | 9 | Captain Cool | Striker |
| Salah | Egypt | 11 | Egyptian King | Striker |
| Mbappé | France | 10 | Lightning Run | Striker |
| Haaland | Norway | 9 | Goal Machine | Striker |
| Bellingham | England | 10 | Box to Box | Midfielder |
| Courtois | Belgium | 1 | The Wall | Goalkeeper |
| Martínez | Argentina | 23 | Penalty King | Goalkeeper |

Every hero can play either role. The preferred side is only a suggestion. A custom player made in **Create** joins the roster as an eleventh, homegrown hero.

## How to play

1. Choose **Striker**, **Goalie** or **Alternate**, pick a hero (or create one), choose **Mixed**, **Maths** or **Spelling** questions, choose a stadium and enter a name.
2. Press the big play button to start the shootout. Open **Arcade** for the Cup and the extra modes, **Gear** for the boot room, and **Help** for the full guide.
3. Read the spelling clue or maths question. Tap one of the three answer buttons before the clock reaches zero. On a keyboard, `1`, `2` and `3` (or `A`, `B`, `C`) also answer.
4. A correct answer opens the aim screen. Swipe or flick towards one of the six goal zones, or tap a zone directly. As a **striker**, choose **left, centre or right** and **high or low**. As a **goalie**, choose **left, centre or right** and **up or stay**. You have five seconds to aim; if you do not choose, the ball goes straight low (or the goalie stays).
5. Watch for the defender wall, SCOUT zone, +10 trick-shot target and power-up cards. Correct streaks earn coins and power-ups; the wall blocks low zones until you shoot a corner or use Wall Breaker.
6. A wrong answer or timeout gives you no aim. Your character still kicks or dives, but the round is lost.
7. After five rounds, three or more correct answers wins the shootout.
8. Spend coins in **Gear**, win the **Cup** for trophies and Golden Gear, then save your score. The board ranks by correct answers first, then spelling answers, then the fastest total answer time.
9. Open **Arcade** for the Daily Challenge, Trick Shots, Friend Duel, Rival Keepers, Weekly League, Achievements, Style & Emotes and the Two-Hero Squad builder. Level up heroes, unlock celebrations, share a result card and keep the daily streak going.

Other controls:

- On the aim screen, swipe anywhere or tap a goal zone.
- `M` toggles sound.
- `P` or `Escape` pauses and resumes.
- The **home** icon in the HUD and on every menu, result and share screen returns to the title screen with a cache-busted hard reload.
- The game pauses automatically when the browser tab is hidden.

## Aiming

After a correct answer, the question dock is replaced by the aim screen and the goal is split into six tappable zones.

| Role | Top row | Bottom row |
| --- | --- | --- |
| Striker | Left high, high, right high | Left low, low, right low |
| Goalie | Left up, up, right up | Left, stay, right |

- A **swipe or flick** chooses the zone in the direction of the gesture. Ending the swipe over a zone locks that zone; a tap on a zone also works.
- The gold trail and highlighted zone preview the choice while dragging. Release to kick or dive.
- The aim clock lasts five seconds. With no selection, a striker shoots centre low and a goalie stays centre low.
- The opponent reacts to the chosen zone: a striker's keeper dives the wrong way, while a goalie's opponent shoots into the saved zone.
- Wrong answers and timeouts skip the aim screen entirely. The character still performs the kick or dive, but the round is lost.
- Aim time does not count towards `durationMs`; the leaderboard speed is measured from question-to-answer.

## Stadiums

Choose a venue on the team sheet. Each has its own lighting and a gameplay quirk:

| Stadium | Look | Quirk |
| --- | --- | --- |
| Wembley Night | Bright night lights and a huge roar | Classic conditions |
| Maracanã Sunset | Golden sky and a party crowd | A little extra ball swing |
| Azteca Evening | Purple high-altitude evening | More ball curve |
| Rainy Riverside | Slick pitch, rain and swirling wind | Strongest wind and visible rain |

The selected stadium is remembered between visits. Rain is drawn procedurally and the wind adds curve to the ball in flight.

## Power-ups, walls and targets

- Correct answers build a streak. At streak 2, 4 and 5 you earn a power-up card.
- **Slow-Mo** adds three seconds to the aim clock.
- **Magnet Ball** bends the shot and awards bonus coins.
- **Wall Breaker** scatters a defender wall; without a wall it gives bonus coins.
- On some striker rounds, a wall of three defenders blocks the low zones. Blocked zones are marked WALL: pick a corner or use Wall Breaker.
- Every aim has a **SCOUT** hint showing the opponent's weak or favourite zone, plus a gold **+10** trick-shot target. Hitting either awards bonus coins.
- Streaks raise the crowd mood, show a streak chip in the HUD and add a small coin bonus.

## Coins, gear and the boot room

- Correct answers and successful shots earn coins. Winning, perfect fives, trick shots, scouted zones and cup stages add more.
- Open **Gear** to buy and equip boots and gloves. Gear changes your player's look and gives a small coin bonus.
- Classic Boots are free. Rocket Boots reward goals, Glue Gloves reward saves, Golden Gear rewards both, and Rainbow Boots add a rainbow trail.
- Winning the Cup unlocks Golden Gear automatically.
- Coins, gear, trophies, best streak and your custom player are stored locally in the browser.

## Cup mode

Open **Arcade** and choose **Cup Tournament** to start a three-match tournament:

1. Quarter-final
2. Semi-final
3. Cup Final

Each stage is a best-of-five shootout. Win to advance; lose and the cup run ends. Stage rewards are 25, 50 and 100 coins. Winning the final adds a trophy to your profile and unlocks Golden Gear. The result screen shows the QF / SF / Final progress.

## Arcade modes

Open **Arcade** from the team sheet:

| Mode | What it is |
| --- | --- |
| Cup Tournament | Three-match knockout: quarter-final, semi-final, final. |
| Daily Challenge | A seeded Mixed-question shootout, always as Striker at a date-chosen stadium. Finish it to build a daily streak; the first clear each day pays 20 coins plus 5 per streak day (capped at 7). |
| Trick Shots | Five aim-only shots. Hit the gold target for coins; go 5/5 for a perfect-round bonus. The best score is saved locally. |
| Friend Duel | Two local players take a five-question shootout each on the same device. Highest score wins; ties go to the faster total answer time. |
| Rival Keepers | Beat Alisson, Courtois, Martínez, Kane and Mbappé in order. First wins pay coins; beat all five for a bonus. |
| Weekly League | The weekly table with Champions / Gold / Silver / Bronze / Prospect divisions, plus a once-per-week participation bonus of 20 coins. |
| Achievements | Twelve badges covering goals, saves, perfect fives, streaks, cups, trick shots, SCOUT hits, coins, daily streaks, rivals, duels and perfect Trick Shot rounds. Rewards are paid automatically. |
| Style & Emotes | Choose from five celebrations. Knee Slide, Siuuu, Shush and Backflip unlock as your profile level rises. |
| Two-Hero Squad | Choose separate striker and goalie heroes for Alternate mode, or jump straight into Alternate with the current squad. |

## Progression, celebrations and sharing

- Every match awards hero XP. Hero levels appear on the team-sheet cards.
- Total XP raises the profile level, which unlocks celebrations in **Style & Emotes**.
- Daily streaks, achievements and the weekly league add extra coins on top of match rewards.
- The full-time result includes **Share score card**, which draws a portrait card in the browser. You can download the PNG or use the native share sheet where available.
- Choose **Commentary: On/Off** in the Arcade. The ticker shows lines during the match; when sound is on, supported browsers also speak them.
- The result share card builds a PNG in the browser. **Share score card** calls the native share sheet with the PNG when file sharing is supported, and automatically downloads the PNG when it is not. The **home** icon is always available to get back to a fresh title screen.
- Each stadium has a different synthesised crowd-chant pattern at kick-off.

## Build your player

Open the **Create** card at the front of the team sheet to make a homegrown hero:

- Name and shirt number.
- Skin tone and hair colour.
- Hair style.
- Kit colour.

The live preview updates as you choose. Save the player and they join the roster for any role, question mode, stadium or cup run. The custom player uses the same aiming, wall, scout and power-up systems as the famous heroes.

## Scoring

- Each round is worth one correct answer.
- Question modes:
  - **Mixed** - three spelling questions and two maths questions (API value `both`).
  - **Maths** - five maths questions with rising difficulty.
  - **Spelling** - five spelling questions.
- A round's time runs from the question appearing to the answer tap. Timeouts count as the full ten seconds.
- `durationMs` is the sum of all five question answer times. The five-second aim phase is not included.
- The leaderboard orders by `score` (correct answers, 0-5) descending, then spelling answers descending, then `durationMs` ascending, then by submission time. This puts the best spellers first among players with the same number of correct answers.

## Leaderboard

The leaderboard is stored in SQLite outside the served directory:

```
~/.local/state/penalty-heroes/penalty.db
```

Override it with `PENALTY_DB`:

```sh
PENALTY_DB=/path/to/penalty.db npm start
```

The board has two views:

- **All time** - every saved score.
- **This week** - scores since Monday 00:00 UTC.

Names are trimmed and normalised to 2-24 characters. Hashtags, apostrophes, spaces, hyphens and underscores are allowed. Links, email addresses and a small blocklist are rejected. Only a salted hash of the client/IP combination is stored for rate limiting.

## Project structure

```
.
├── index.html
├── styles.css
├── data.js            Heroes, clues, roles and venues
├── questions.js       Maths and spelling round generator
├── audio.js           WebAudio music, crowd and effects
├── art.js             Procedural canvas stadium, goal, ball and players
├── game.js            Title flow, questions, timer, animation and UI
├── favicon.svg
├── manifest.webmanifest
├── assets/
│   ├── fonts/         Baloo 2 and Nunito (SIL Open Font License)
│   └── icons/
├── server/
│   ├── server.js      Static file server and JSON API
│   ├── leaderboard.js SQLite store and ranking
│   ├── validate.js    Score and display-name validation
│   └── static.js      Safe static file serving
├── e2e/
├── scripts/
├── test/
├── Makefile
├── lefthook.yml
├── playwright.config.js
├── .agents/skills/penalty-heroes-testing/
└── package.json
```

## Running locally

Requirements: Node.js 24 or newer, because the leaderboard uses the built-in `node:sqlite` module.

```sh
npm start
```

Open `http://localhost:4319/`.

Run the server tests:

```sh
npm test
```

## Testing and analysis

The repository has a layered verification harness driven by the `Makefile`:

```sh
make install        # npm ci + Playwright Chromium
make test-fast      # oxfmt/lint/static checks + unit and contract tests
make test-affected  # fast checks + browser tests selected from changed files
make test-e2e       # full Chromium suite (excluding perf)
make test-all       # fast checks + full browser suite + perf
make test-live      # deployed URL smoke test
```

### Tooling

- **oxfmt** formats JavaScript and JSON (`npm run format`, `npm run format:check`).
- **oxlint** runs fast correctness linting across the app and tests.
- **Biome** provides a second high-signal lint pass.
- **lefthook** installs pre-commit format/lint/static checks and a pre-push affected-test run (`make hooks`).
- **Playwright** covers smoke, screens, gameplay, modes, profile, responsive/mobile, accessibility, visual, resilience and performance.
- **Axe** checks serious/critical accessibility violations on the title, Arcade, daily, result, question and aim screens.

The browser server uses a temporary SQLite database on port `4322`; production leaderboard data is never touched. `?debug=1` exposes `window.__penaltyHeroes` only in test sessions.

See `.agents/skills/penalty-heroes-testing/SKILL.md` for the full harness workflow and failure rules.

## API

```text
GET  /api/health
GET  /api/leaderboard?limit=50
GET  /api/leaderboard?limit=50&period=weekly
POST /api/leaderboard
```

Example score submission:

```json
{
  "name": "Sam the Striker",
  "character": "ronaldo",
  "role": "striker",
  "mode": "both",
  "score": 4,
  "spelling": 2,
  "durationMs": 8200,
  "clientId": "device-generated-id"
}
```

`role` is `striker`, `goalie` or `alternate`. `character` is one of the ten hero ids or `custom`. `mode` is `both`, `math` or `spelling`. The role value `alternate` swaps striker and goalie each round; legacy scores with `both` are still accepted and displayed as **Alternate**. `score` is 0-5. `spelling` is the number of spelling questions answered correctly and cannot exceed `score`. In spelling mode `spelling` must equal `score`; in maths mode it must be 0; in mixed mode (API value `both`) it can be at most 3. `durationMs` must be between 1,000 and 120,000 milliseconds.

The POST response includes the player's global rank and stored entry. Duplicate submissions with the same name, hero, role, mode, score and time within 60 seconds are suppressed.

## Deployment

The live site is a single Node process on port 4319 behind an OpenTunnel route:

```sh
opentunnel route add 4319
```

The user service is installed at `~/.config/systemd/user/penalty-heroes.service`:

```sh
systemctl --user enable --now penalty-heroes.service
```

The live hostname for this deployment is:

```
https://45c9cb70d934ff39.c5l2ubnmx35l.opentunnel.xyz
```

## Data and privacy

- No accounts, email addresses, passwords or analytics.
- The SQLite database is stored outside the repository and is not committed.
- Display names on the leaderboard are public by design.
- Coins, gear, trophies, best streak, custom player, squad, hero XP, achievements, daily streak, rival progress, Trick Shot best, duel wins and celebration choice are stored only in this browser's localStorage.
- There are no real-money purchases or payment details.
- The repository contains no database files, logs, secrets or private keys.
- Only a salted hash of the client/IP value is stored, for rate limiting.

## Credits

- Design, code and procedural artwork: Penalty Heroes project.
- Fonts: Baloo 2 and Nunito, licensed under the SIL Open Font License. Licence files are included in `assets/fonts/`.
- This is a fan-made school project. It is not affiliated with any player, club, league or federation.
