// shots.js — staged scenes for the entry screenshots (?shot=...).
// Deterministic: a fixed seed, so the same URL always shows the same
// round. The plain game (no ?shot=) is untouched by this module.
//
//   ?shot=start  — the title screen with the rules and controls
//   ?shot=play   — a round in progress, with a half-built word and the
//                  feedback line showing what fits and what does not
//   ?shot=end    — the final screen after a finished game
//
// When a scene is ready, main.js sets html[data-shot-ready="true"].

import { CONFIG } from './config.js';
import { seededRng, startRound, submitGuess, placeTile, newGame } from './state.js';

/** Build the game state for a staged scene. Returns null for no staging. */
export function stageScene(params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const rng = seededRng(CONFIG.shotSeed);
  const game = newGame(rng);

  if (shot === 'start') {
    game.screen = 'start';
    return game;
  }
  if (shot === 'play') {
    startRound(game);
    // A believable mid-round state: the first three letters of the link
    // word are placed, and the feedback line shows what a near miss
    // teaches — the left link fits, the right one does not yet.
    const rs = game.roundState;
    const link = rs.linkWord;
    for (let i = 0; i < 3; i++) {
      const tile = rs.bank.find(
        (t) => t.letter === link[i] && !rs.placed.includes(t.id),
      );
      if (tile) placeTile(game, tile.id);
    }
    rs.feedback = {
      kind: 'partial-right',
      message: `Left link fits, but the word must END with "${rs.chain.words[rs.chain.linkIndex + 1].slice(0, 2).toUpperCase()}" to join ${rs.chain.words[rs.chain.linkIndex + 1].toUpperCase()}.`,
    };
    game.screen = 'play';
    return game;
  }
  if (shot === 'roundend') {
    // Solve one round with the link word: the round-end screen, with the
    // points and the message the player earned.
    startRound(game);
    const rs = game.roundState;
    for (let i = 0; i < rs.linkWord.length; i++) {
      const tile = rs.bank.find(
        (t) => t.letter === rs.linkWord[i] && !rs.placed.includes(t.id),
      );
      if (tile) placeTile(game, tile.id);
    }
    submitGuess(game);
    return game;
  }
  if (shot === 'end') {
    // Play a full game quickly: solve every round with the link word.
    for (let r = 0; r < CONFIG.roundsPerGame; r++) {
      startRound(game);
      const rs = game.roundState;
      for (let i = 0; i < rs.linkWord.length; i++) {
        const tile = rs.bank.find(
          (t) => t.letter === rs.linkWord[i] && !rs.placed.includes(t.id),
        );
        if (tile) placeTile(game, tile.id);
      }
      submitGuess(game);
      if (r < CONFIG.roundsPerGame - 1) {
        // Advance: the round-end screen is skipped by starting the next.
        game.screen = 'play';
      }
    }
    game.screen = 'end';
    return game;
  }
  return null;
}
