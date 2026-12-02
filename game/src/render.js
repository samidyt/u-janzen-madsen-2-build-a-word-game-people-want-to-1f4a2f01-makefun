// render.js — everything the player sees: the chain, the tile bank, the
// feedback line, and the start / round-end / final screens. Reads the
// state object; writes only DOM.

import { CONFIG } from './config.js';
import { currentGuess } from './state.js';

/** Letters in each answer slot, '' where empty (mirrors state.currentGuess). */
export function slotLetters(game) {
  const rs = game.roundState;
  if (!rs) return [];
  const placed = rs.placed.map((id) => rs.bank.find((t) => t.id === id).letter);
  const out = new Array(rs.linkWord.length).fill('');
  rs.revealed.forEach((slot) => {
    out[slot] = rs.linkWord[slot];
  });
  let pi = 0;
  for (let i = 0; i < out.length; i++) {
    if (out[i] === '' && pi < placed.length) out[i] = placed[pi++];
  }
  return out;
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

/** Render one chain word, marking its shared letters with the neighbours. */
function chainWord(word, index, linkIndex) {
  const wrap = el('span', 'chain-word');
  if (index === linkIndex) {
    wrap.classList.add('chain-word--missing');
    wrap.textContent = '?'.repeat(word.length);
    wrap.title = 'The missing link — rebuild it below';
    return wrap;
  }
  const letters = word.split('');
  letters.forEach((ch, i) => {
    const s = el('span', 'chain-letter', ch.toUpperCase());
    // First two letters are shared with the previous word; last two
    // with the next word. Colour them so the link rule is visible.
    if (i < 2 && index > 0) s.classList.add('shared-left');
    if (i >= letters.length - 2 && index < 4) s.classList.add('shared-right');
    wrap.appendChild(s);
  });
  return wrap;
}

/** The arrow between two chain words, labelled with the shared letters. */
function chainLink(left, right) {
  const shared = left.slice(-2).toUpperCase();
  const wrap = el('span', 'chain-link');
  wrap.appendChild(el('span', 'chain-link-letters', shared));
  wrap.appendChild(el('span', 'chain-link-arrow', '→'));
  wrap.title = `"${shared}" joins ${left.toUpperCase()} to ${right.toUpperCase()}`;
  return wrap;
}

function renderHeader(game, root) {
  const header = el('header', 'hud');
  const left = el('div', 'hud-left');
  left.appendChild(el('span', 'hud-title', 'MISSING LINK'));
  left.appendChild(el('span', 'hud-sub', 'the word-chain puzzle'));
  const stats = el('div', 'hud-stats');
  stats.appendChild(el('span', 'hud-stat', `Round ${Math.max(game.round, 1)}/${CONFIG.roundsPerGame}`));
  stats.appendChild(el('span', 'hud-stat hud-stat--score', `Score ${game.score}`));
  const streak = el('span', 'hud-stat', `Streak ${game.streak}`);
  if (game.streak >= 3) streak.classList.add('hud-stat--hot');
  stats.appendChild(streak);
  header.appendChild(left);
  header.appendChild(stats);
  root.appendChild(header);
}

function renderChain(game, root) {
  const rs = game.roundState;
  const section = el('section', 'chain-section');
  section.appendChild(el('h2', 'section-label', 'THE CHAIN — every word shares two letters with its neighbour'));
  const chain = el('div', 'chain');
  rs.chain.words.forEach((word, i) => {
    chain.appendChild(chainWord(word, i, rs.chain.linkIndex));
    if (i < rs.chain.words.length - 1) {
      chain.appendChild(chainLink(word, rs.chain.words[i + 1]));
    }
  });
  section.appendChild(chain);
  const hint = el('p', 'chain-hint');
  const left = rs.chain.words[rs.chain.linkIndex - 1];
  const right = rs.chain.words[rs.chain.linkIndex + 1];
  hint.innerHTML = '';
  hint.appendChild(document.createTextNode('The missing word starts with '));
  hint.appendChild(el('b', 'hl-left', `"${left.slice(-2).toUpperCase()}"`));
  hint.appendChild(document.createTextNode(' (from ' + left.toUpperCase() + ') and ends with '));
  hint.appendChild(el('b', 'hl-right', `"${right.slice(0, 2).toUpperCase()}"`));
  hint.appendChild(document.createTextNode(' (to join ' + right.toUpperCase() + '). Any word that fits both links counts.'));
  section.appendChild(hint);
  root.appendChild(section);
}

function renderAnswer(game, root) {
  const rs = game.roundState;
  const section = el('section', 'answer-section');
  section.appendChild(el('h2', 'section-label', 'YOUR WORD'));
  const slots = el('div', 'answer-slots');
  const letters = slotLetters(game);
  letters.forEach((ch, i) => {
    const slot = el('span', 'answer-slot', ch ? ch.toUpperCase() : '');
    if (rs.revealed.has(i)) slot.classList.add('answer-slot--hint');
    if (!ch) slot.classList.add('answer-slot--empty');
    slots.appendChild(slot);
  });
  section.appendChild(slots);

  // Timer bar.
  const timer = el('div', 'timer');
  const fill = el('div', 'timer-fill');
  const pct = Math.max(0, (rs.secondsLeft / CONFIG.secondsPerRound) * 100);
  fill.style.width = `${pct}%`;
  if (rs.secondsLeft <= 15) fill.classList.add('timer-fill--low');
  timer.appendChild(fill);
  timer.appendChild(el('span', 'timer-text', `${Math.ceil(rs.secondsLeft)}s left`));
  section.appendChild(timer);

  // Feedback line: the game's readable verdict on the last guess.
  const fb = el('p', 'feedback');
  if (rs.feedback) {
    fb.textContent = rs.feedback.message;
    fb.classList.add(`feedback--${rs.feedback.kind}`);
  } else if (game.screen === 'play') {
    fb.textContent = 'Click the letter tiles, or type — Enter checks your word.';
  }
  section.appendChild(fb);
  root.appendChild(section);
}

function renderBank(game, root, handlers) {
  const rs = game.roundState;
  const section = el('section', 'bank-section');
  section.appendChild(el('h2', 'section-label', 'LETTER BANK — click a tile to place it, click a placed tile to take it back'));
  const bank = el('div', 'bank');
  const placed = new Set(rs.placed);
  rs.bank.forEach((tile) => {
    const b = el('button', 'tile', tile.letter.toUpperCase());
    b.type = 'button';
    b.dataset.tileId = tile.id;
    if (placed.has(tile.id)) {
      b.classList.add('tile--placed');
      b.disabled = true;
    }
    b.addEventListener('click', () => handlers.onTile(tile.id));
    bank.appendChild(b);
  });
  section.appendChild(bank);

  const actions = el('div', 'actions');
  const check = el('button', 'btn btn--primary', '✓  Check word  (Enter)');
  check.type = 'button';
  check.addEventListener('click', handlers.onCheck);
  const back = el('button', 'btn', '⌫  Take back');
  back.type = 'button';
  back.addEventListener('click', handlers.onBackspace);
  const shuffleBtn = el('button', 'btn', '⇄  Shuffle');
  shuffleBtn.type = 'button';
  shuffleBtn.addEventListener('click', handlers.onShuffle);
  const hintBtn = el('button', 'btn', `💡  Hint  (−${CONFIG.hintCost} pts)`);
  hintBtn.type = 'button';
  hintBtn.disabled = game.score < CONFIG.hintCost || rs.revealed.size >= 2;
  hintBtn.addEventListener('click', handlers.onHint);
  const howBtn = el('button', 'btn', '?  How to play');
  howBtn.type = 'button';
  howBtn.addEventListener('click', handlers.onHow);
  actions.append(check, back, shuffleBtn, hintBtn, howBtn);
  section.appendChild(actions);
  root.appendChild(section);
}

function renderStart(game, root, handlers) {
  const screen = el('div', 'screen screen--start');
  screen.appendChild(el('h1', 'game-title', 'MISSING LINK'));
  screen.appendChild(el('p', 'tagline', 'The word-chain puzzle — find the word that links two words together.'));
  const how = el('div', 'howto');
  how.appendChild(el('h2', null, 'How to play'));
  const rules = el('ol', 'howto-list');
  [
    'Each round shows a chain of five words. Neighbours share two letters: the end of one word is the start of the next.',
    'One word in the middle is missing. Rebuild it from the letter bank below the chain.',
    'Your word must START with the last two letters of the word on its left, and END with the first two letters of the word on its right.',
    'Any dictionary word that fits both links counts — sometimes more than one answer works. A different valid link is still a win.',
    'Solve fast for a speed bonus, keep a streak for +25 a round, and use a Hint (−25 pts) when you are stuck. 75 seconds a round, 10 rounds a game.',
  ].forEach((text) => rules.appendChild(el('li', null, text)));
  how.appendChild(rules);
  const controls = el('p', 'howto-controls');
  controls.innerHTML = '';
  controls.appendChild(el('b', null, 'Controls: '));
  controls.appendChild(document.createTextNode('click tiles or type letters · Backspace takes a letter back · Enter checks your word · H hints · S shuffles the bank.'));
  how.appendChild(controls);
  const twist = el('p', 'howto-twist');
  twist.innerHTML = '';
  twist.appendChild(el('b', null, 'The twist: '));
  twist.appendChild(document.createTextNode('you are not guessing a word — you are repairing a chain. The wordplay is in the joints: two letters on each side decide whether a word can possibly fit, so every guess teaches you something about the next one.'));
  how.appendChild(twist);
  screen.appendChild(how);
  const play = el('button', 'btn btn--primary btn--big', '▶  Play — 10 rounds');
  play.type = 'button';
  play.addEventListener('click', handlers.onPlay);
  screen.appendChild(play);
  screen.appendChild(el('p', 'footnote', 'A complete word game in one page. No install, no network, no account — just words.'));
  root.appendChild(screen);
}

function renderRoundEnd(game, root, handlers) {
  const r = game.lastResult;
  const screen = el('div', 'screen screen--roundend');
  const title = el('h1', 'roundend-title', r.kind === 'solved' ? 'Chain repaired!' : "Time's up!");
  screen.appendChild(title);
  screen.appendChild(el('p', 'roundend-msg', r.message));
  const stats = el('div', 'roundend-stats');
  stats.appendChild(el('span', 'roundend-stat', `Round ${game.round}/${CONFIG.roundsPerGame}`));
  stats.appendChild(el('span', 'roundend-stat', `Score ${game.score}`));
  stats.appendChild(el('span', 'roundend-stat', `Streak ${game.streak}`));
  screen.appendChild(stats);
  const nextLabel = game.round >= CONFIG.roundsPerGame ? 'See my results  →' : 'Next round  →';
  const next = el('button', 'btn btn--primary btn--big', nextLabel);
  next.type = 'button';
  next.addEventListener('click', handlers.onNext);
  screen.appendChild(next);
  root.appendChild(screen);
}

function renderEnd(game, root, handlers) {
  const accuracy = game.attempted > 0 ? Math.round((game.solved / game.attempted) * 100) : 0;
  const screen = el('div', 'screen screen--end');
  screen.appendChild(el('h1', 'game-title', 'GAME OVER'));
  screen.appendChild(el('p', 'tagline', 'Every chain repaired — or out of time. Here is how you did.'));
  const score = el('div', 'final-score');
  score.appendChild(el('span', 'final-score-num', String(game.score)));
  score.appendChild(el('span', 'final-score-label', 'points'));
  screen.appendChild(score);
  const stats = el('div', 'final-stats');
  [
    [`Words linked`, `${game.solved} / ${CONFIG.roundsPerGame}`],
    [`Best streak`, `${game.bestStreak}`],
    [`Guesses`, `${game.attempted} (${accuracy}% solved first try)`],
    [`Hints used`, `${game.hintsUsed}`],
  ].forEach(([label, value]) => {
    const row = el('div', 'final-stat');
    row.appendChild(el('span', 'final-stat-label', label));
    row.appendChild(el('span', 'final-stat-value', value));
    stats.appendChild(row);
  });
  screen.appendChild(stats);
  const verdict = el('p', 'final-verdict');
  verdict.textContent =
    game.solved === CONFIG.roundsPerGame
      ? 'A perfect run — every link found. The chains salute you.'
      : game.solved >= 7
        ? 'A strong chain-smith. A few links slipped away — run it back.'
        : game.solved >= 4
          ? 'The chains are warming up to you. Watch the shared letters and the links will come.'
          : 'The chains won this time. Remember: the last two letters on the left and the first two on the right are the whole puzzle.';
  screen.appendChild(verdict);
  const again = el('button', 'btn btn--primary btn--big', '↻  Play again');
  again.type = 'button';
  again.addEventListener('click', handlers.onPlayAgain);
  screen.appendChild(again);
  root.appendChild(screen);
}

/** Re-render the whole app for the current game state. */
export function render(game, root, handlers) {
  root.innerHTML = '';
  if (game.screen === 'start') {
    renderStart(game, root, handlers);
  } else {
    renderHeader(game, root);
    if (game.screen === 'play') {
      renderChain(game, root);
      renderAnswer(game, root);
      renderBank(game, root, handlers);
    } else if (game.screen === 'roundEnd') {
      renderRoundEnd(game, root, handlers);
    } else if (game.screen === 'end') {
      renderEnd(game, root, handlers);
    }
  }
  // Debug state for the play-test harness: JSON, never shown.
  const debug = el('pre', 'debug-hidden');
  debug.id = 'debug';
  debug.textContent = JSON.stringify({
    screen: game.screen,
    round: game.round,
    score: game.score,
    streak: game.streak,
    solved: game.solved,
    attempted: game.attempted,
    guess: game.roundState ? currentGuess(game) : '',
    linkWord: game.roundState ? game.roundState.linkWord : null,
    chain: game.roundState ? game.roundState.chain.words : null,
    secondsLeft: game.roundState ? Math.ceil(game.roundState.secondsLeft) : null,
  });
  root.appendChild(debug);
}
