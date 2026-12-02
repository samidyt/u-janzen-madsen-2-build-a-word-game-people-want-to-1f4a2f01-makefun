// input.js — keyboard and click handling. One job: turn player actions
// into state calls, then ask main.js to re-render.

import {
  placeTile,
  removeTile,
  submitGuess,
  useHint,
  shuffleBank,
  nextAfterRound,
} from './state.js';
import { sound } from './sound.js';

/** Wire the keyboard. `api` is { game, rerender, showHow }. */
export function bindKeyboard(api) {
  document.addEventListener('keydown', (event) => {
    const { game } = api;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;

    if (game.screen === 'start' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      api.onPlay();
      return;
    }
    if (game.screen === 'roundEnd' && key === 'Enter') {
      event.preventDefault();
      api.onNext();
      return;
    }
    if (game.screen === 'end' && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      api.onPlayAgain();
      return;
    }
    if (game.screen !== 'play' || !game.roundState) return;
    const rs = game.roundState;
    if (rs.status !== 'playing') return;

    if (key === 'Enter') {
      event.preventDefault();
      checkWord(api);
    } else if (key === 'Backspace') {
      event.preventDefault();
      if (removeTile(game)) sound.remove();
      api.rerender();
    } else if (key === 'h' || key === 'H') {
      if (useHint(game) !== null) sound.partial();
      api.rerender();
    } else if (key === 's' || key === 'S') {
      shuffleBank(game);
      sound.click();
      api.rerender();
    } else if (/^[a-zA-Z]$/.test(key)) {
      // Type a letter: place the first matching unplaced bank tile.
      const letter = key.toLowerCase();
      const tile = rs.bank.find(
        (t) => t.letter === letter && !rs.placed.includes(t.id),
      );
      if (tile && placeTile(game, tile.id)) {
        sound.place();
        api.rerender();
      }
    }
  });
}

/** Check the current guess and play the matching sound. */
export function checkWord(api) {
  const { game } = api;
  const result = submitGuess(game);
  if (!result) return;
  if (result.kind === 'solved') sound.solved();
  else if (result.kind === 'partial-left' || result.kind === 'partial-right') sound.partial();
  else sound.wrong();
  api.rerender();
}

/** Handlers passed to render(): every button on the page. */
export function makeHandlers(api) {
  const { game } = api;
  return {
    onPlay() {
      api.onPlay();
    },
    onPlayAgain() {
      api.onPlayAgain();
    },
    onNext() {
      nextAfterRound(game);
      api.rerender();
    },
    onTile(tileId) {
      if (placeTile(game, tileId)) {
        sound.place();
        api.rerender();
      }
    },
    onCheck() {
      checkWord(api);
    },
    onBackspace() {
      if (removeTile(game)) sound.remove();
      api.rerender();
    },
    onShuffle() {
      shuffleBank(game);
      sound.click();
      api.rerender();
    },
    onHint() {
      if (useHint(game) !== null) sound.partial();
      api.rerender();
    },
    onHow() {
      api.showHow();
    },
  };
}
