// config.js — the tuning knobs for Missing Link. One place, one job.

export const CONFIG = {
  roundsPerGame: 10,
  chainLength: 5,
  linkIndex: 2, // the hidden word sits in the middle of the chain
  secondsPerRound: 75,
  basePoints: 100,
  speedBonusMax: 50, // extra points for a fast solve, scaled by time left
  streakStep: 25, // +25 per consecutive solve, capped by streakCap
  streakCap: 100,
  hintCost: 25,
  // Decoys in the letter bank by round: early rounds are clean, later
  // rounds add look-alike letters.
  decoysForRound(round) {
    if (round <= 3) return 0;
    if (round <= 6) return 1;
    return 2;
  },
  // Seeded RNG for staged screenshots; live games use Math.random.
  shotSeed: 7,
};
