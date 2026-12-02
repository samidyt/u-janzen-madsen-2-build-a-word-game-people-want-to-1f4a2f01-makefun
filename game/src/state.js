// state.js — the game's state: rounds, score, streak, timer, and the
// answer the player is building. No DOM here; render.js reads this.

import { CONFIG } from './config.js';
import {
  WORDS,
  buildChain,
  bridgesFor,
  FALLBACK_CHAINS,
  makeBank,
  shuffle,
} from './words.js';

/** A tiny seeded RNG (mulberry32) so staged screenshots are stable. */
export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(rng) {
  return {
    screen: 'start', // start | play | roundEnd | end
    rng,
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    attempted: 0,
    hintsUsed: 0,
    roundState: null, // the current round, built by startRound()
    lastResult: null, // { kind, word, points, message } shown after a round
    usedChains: [],
  };
}

/** Pick a fresh chain the player has not seen yet this game. */
function pickChain(game) {
  for (let i = 0; i < 40; i++) {
    const chain = buildChain(game.rng, CONFIG.chainLength, CONFIG.linkIndex);
    if (!chain) continue;
    const key = chain.words.join('-');
    if (game.usedChains.includes(key)) continue;
    game.usedChains.push(key);
    return chain;
  }
  // The random builder gave up: fall back to a hand-checked chain.
  const unused = FALLBACK_CHAINS.filter(
    (c) => !game.usedChains.includes(c.join('-')),
  );
  const words = unused.length > 0 ? unused[0] : FALLBACK_CHAINS[0];
  game.usedChains.push(words.join('-'));
  return { words: [...words], linkIndex: CONFIG.linkIndex };
}

export function startRound(game) {
  game.round += 1;
  const chain = pickChain(game);
  const linkWord = chain.words[chain.linkIndex];
  const decoys = CONFIG.decoysForRound(game.round);
  const bank = makeBank(linkWord, decoys, game.rng);
  game.roundState = {
    chain,
    linkWord,
    bank,
    placed: [], // tile ids in the order the player placed them
    revealed: new Set(), // slot indexes the hint filled in
    secondsLeft: CONFIG.secondsPerRound,
    status: 'playing', // playing | solved | skipped
    feedback: null, // { kind, message } for the feedback line
    submittedWord: '',
    accepted: bridgesFor(
      chain.words[chain.linkIndex - 1],
      chain.words[chain.linkIndex + 1],
    ),
  };
  game.screen = 'play';
  return game.roundState;
}

/** The word the player has spelled so far, in slot order. */
export function currentGuess(game) {
  const rs = game.roundState;
  if (!rs) return '';
  const slots = rs.placed.map((id) => rs.bank.find((t) => t.id === id).letter);
  // Hint-revealed slots sit in their fixed positions.
  const out = new Array(rs.linkWord.length).fill('');
  rs.revealed.forEach((slot) => {
    out[slot] = rs.linkWord[slot];
  });
  let placed = 0;
  for (let i = 0; i < out.length; i++) {
    if (out[i] === '' && placed < slots.length) out[i] = slots[placed++];
  }
  return out.join('');
}

/** Place a bank tile into the next free slot. Returns true if placed. */
export function placeTile(game, tileId) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return false;
  if (rs.placed.includes(tileId)) return false;
  const freeSlots = rs.linkWord.length - rs.revealed.size;
  if (rs.placed.length >= freeSlots) return false;
  rs.placed.push(tileId);
  rs.feedback = null;
  return true;
}

/** Remove a placed tile (or the last one). */
export function removeTile(game, tileId) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return false;
  const i = tileId ? rs.placed.indexOf(tileId) : rs.placed.length - 1;
  if (i < 0) return false;
  rs.placed.splice(i, 1);
  rs.feedback = null;
  return true;
}

/** Reveal one correct letter in its slot. Costs points; at most 2 per round. */
export function useHint(game) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return null;
  if (game.score < CONFIG.hintCost) return null;
  if (rs.revealed.size >= 2) return null;
  const hidden = [];
  for (let i = 0; i < rs.linkWord.length; i++) {
    if (!rs.revealed.has(i)) hidden.push(i);
  }
  if (hidden.length === 0) return null;
  const slot = hidden[Math.floor(game.rng() * hidden.length)];
  rs.revealed.add(slot);
  game.score = Math.max(0, game.score - CONFIG.hintCost);
  game.hintsUsed += 1;
  // A revealed letter may sit on a tile the player already placed; drop
  // the extra placed tiles so the slot count stays exact.
  const freeSlots = rs.linkWord.length - rs.revealed.size;
  while (rs.placed.length > freeSlots) rs.placed.pop();
  rs.feedback = {
    kind: 'hint',
    message: `Hint: slot ${slot + 1} is "${rs.linkWord[slot].toUpperCase()}". −${CONFIG.hintCost} pts.`,
  };
  return slot;
}

/**
 * Judge the submitted word. Returns { kind, points, message } where kind
 * is solved | partial-left | partial-right | not-a-word | no-fit.
 */
export function submitGuess(game) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return null;
  const guess = currentGuess(game).toLowerCase();
  rs.submittedWord = guess;
  game.attempted += 1;
  const left = rs.chain.words[rs.chain.linkIndex - 1];
  const right = rs.chain.words[rs.chain.linkIndex + 1];
  const fitsLeft = guess.slice(0, 2) === left.slice(-2);
  const fitsRight = guess.slice(-2) === right.slice(0, 2);

  if (guess.length < rs.linkWord.length) {
    rs.feedback = {
      kind: 'short',
      message: `Too short — the missing word has ${rs.linkWord.length} letters.`,
    };
    return rs.feedback;
  }
  if (!WORDS.includes(guess)) {
    rs.feedback = {
      kind: 'not-a-word',
      message: `"${guess.toUpperCase()}" is not in the word list. Try another spelling.`,
    };
    return rs.feedback;
  }
  if (fitsLeft && fitsRight) {
    const speed = Math.round(
      (rs.secondsLeft / CONFIG.secondsPerRound) * CONFIG.speedBonusMax,
    );
    const streakBonus = Math.min(game.streak * CONFIG.streakStep, CONFIG.streakCap);
    const points = CONFIG.basePoints + speed + streakBonus;
    game.score += points;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solved += 1;
    rs.status = 'solved';
    game.lastResult = {
      kind: 'solved',
      word: guess,
      points,
      message:
        guess === rs.linkWord
          ? `Solved! ${guess.toUpperCase()} links ${left.toUpperCase()} to ${right.toUpperCase()}. +${points} pts`
          : `Solved with a twist! ${guess.toUpperCase()} also links ${left.toUpperCase()} to ${right.toUpperCase()}. +${points} pts`,
    };
    game.screen = 'roundEnd';
    return game.lastResult;
  }
  const leftNeed = left.slice(-2).toUpperCase();
  const rightNeed = right.slice(0, 2).toUpperCase();
  if (fitsLeft) {
    rs.feedback = {
      kind: 'partial-right',
      message: `Left link fits, but the word must END with "${rightNeed}" to join ${right.toUpperCase()}.`,
    };
  } else if (fitsRight) {
    rs.feedback = {
      kind: 'partial-left',
      message: `Right link fits, but the word must START with "${leftNeed}" to follow ${left.toUpperCase()}.`,
    };
  } else {
    rs.feedback = {
      kind: 'no-fit',
      message: `No fit — it must start with "${leftNeed}" and end with "${rightNeed}".`,
    };
  }
  return rs.feedback;
}

/** Time ran out on the round: no points, streak resets, move on. */
export function timeOutRound(game) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return null;
  rs.status = 'skipped';
  game.streak = 0;
  game.lastResult = {
    kind: 'timeout',
    word: rs.linkWord,
    points: 0,
    message: `Time! The link was ${rs.linkWord.toUpperCase()} — it bridges ${rs.chain.words[rs.chain.linkIndex - 1].toUpperCase()} and ${rs.chain.words[rs.chain.linkIndex + 1].toUpperCase()}.`,
  };
  game.screen = 'roundEnd';
  return game.lastResult;
}

/** Advance after a round-end screen: next round, or the final screen. */
export function nextAfterRound(game) {
  if (game.round >= CONFIG.roundsPerGame) {
    game.screen = 'end';
    return null;
  }
  return startRound(game);
}

/** Shuffle the unplaced bank tiles. */
export function shuffleBank(game) {
  const rs = game.roundState;
  if (!rs || rs.status !== 'playing') return;
  const placed = new Set(rs.placed);
  const free = rs.bank.filter((t) => !placed.has(t.id));
  const shuffled = shuffle(free, game.rng);
  const out = [];
  let fi = 0;
  for (const t of rs.bank) {
    out.push(placed.has(t.id) ? t : shuffled[fi++]);
  }
  rs.bank = out;
}
