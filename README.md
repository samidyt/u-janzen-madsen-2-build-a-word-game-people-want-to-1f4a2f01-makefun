[![Missing Link — Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/samidyt/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-makefun/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/samidyt/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-makefun/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Missing Link — the word-chain puzzle

An original word game for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

Each round shows a chain of five words. Neighbours share two letters: the
end of one word is the start of the next (`CASTLE → LEMON → ONION → ONSET
→ ETHIC`). One word in the middle is missing. Rebuild it from the shuffled
letter bank.

**The twist:** you are not guessing a word — you are repairing a chain. The
wordplay lives in the joints: your word must start with the last two
letters of the word on its left and end with the first two letters of the
word on its right. Any dictionary word that fits both links counts, so
sometimes more than one answer works, and a different valid link is still
a win.

## How to play

- **Goal:** solve all 10 rounds. 75 seconds per round.
- **Place letters:** click a letter tile, or type the letter on your keyboard.
- **Take a letter back:** click a placed tile, or press Backspace.
- **Check your word:** press Enter or the Check button. The game tells you
  exactly which link fits and which does not — a near miss is feedback,
  not a dead end.
- **Hint (H):** reveals one letter for −25 points (max 2 per round).
- **Shuffle (S):** reshuffles the letter bank.
- **Scoring:** 100 points per solve, plus up to 50 for speed, plus a streak
  bonus (+25 per consecutive solve, capped at +100).

## Play it

Serve `game/` with any static server and open `index.html` — no install,
no network, no account:

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

| File | What it does |
| --- | --- |
| `game/index.html` | The page shell. |
| `game/styles.css` | The whole look: paper, ink, and the two link colours. |
| `game/src/config.js` | Tuning knobs: rounds, timer, scoring, decoys. |
| `game/src/words.js` | The word list, the chain builder, and the bridge check. |
| `game/src/state.js` | Rounds, score, streak, timer, guesses, hints. |
| `game/src/render.js` | Everything the player sees: chain, bank, screens. |
| `game/src/input.js` | Keyboard and click handling. |
| `game/src/sound.js` | Tiny WebAudio beeps (no files, no network). |
| `game/src/shots.js` | Staged scenes for the entry screenshots (`?shot=`). |
| `game/src/main.js` | Boot: state, input, timer, re-render. |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/` and writes `dossier.json`. |
| `screenshots/` | 4 screenshots of the game, taken in a real browser. |

## License

MIT — see `LICENSE`.
