// main.js — boot: build the game state, wire input, run the timer,
// and re-render on every change. No game logic lives here.

import { CONFIG } from './config.js';
import { newGame, startRound, timeOutRound, nextAfterRound } from './state.js';
import { render } from './render.js';
import { bindKeyboard, makeHandlers } from './input.js';
import { stageScene } from './shots.js';
import { sound } from './sound.js';

const root = document.getElementById('app');
const params = new URLSearchParams(window.location.search);

// A staged screenshot scene (?shot=...) or a fresh live game.
let game = stageScene(params);
let staged = game !== null;
if (!game) game = newGame(Math.random);

let timerId = null;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function startTimer() {
  stopTimer();
  let lastShownSecond = -1;
  timerId = setInterval(() => {
    const rs = game.roundState;
    if (!rs || game.screen !== 'play' || rs.status !== 'playing') {
      stopTimer();
      return;
    }
    rs.secondsLeft = Math.max(0, rs.secondsLeft - 0.25);
    if (rs.secondsLeft <= 0) {
      stopTimer();
      sound.timeout();
      timeOutRound(game);
      rerender();
      return;
    }
    // Re-render only when the displayed second changes: rebuilding the
    // whole DOM four times a second would swallow clicks mid-play.
    const shown = Math.ceil(rs.secondsLeft);
    if (shown !== lastShownSecond) {
      lastShownSecond = shown;
      rerender();
    }
  }, 250);
}

function rerender() {
  render(game, root, handlers);
  if (game.screen === 'play' && game.roundState?.status === 'playing') {
    startTimer();
  } else {
    stopTimer();
  }
  document.documentElement.dataset.shotReady = 'true';
}

const api = {
  get game() {
    return game;
  },
  rerender,
  onPlay() {
    sound.click();
    game = newGame(staged ? game.rng : Math.random);
    startRound(game);
    rerender();
  },
  onPlayAgain() {
    sound.click();
    game = newGame(Math.random);
    startRound(game);
    rerender();
  },
  onNext() {
    sound.click();
    nextAfterRound(game);
    rerender();
  },
  showHow() {
    // The how-to panel lives on the start screen; jump back to it.
    // Pressing Play there starts a fresh game.
    game.screen = 'start';
    rerender();
  },
};

const handlers = makeHandlers(api);
bindKeyboard(api);
rerender();
