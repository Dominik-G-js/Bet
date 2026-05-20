export const BASE_CORRECT = 3;
// Kept as an alias so existing imports/tests referencing the flat value stay valid.
export const CORRECT_PREDICTION_POINTS = BASE_CORRECT;
export const WRONG_PREDICTION_POINTS = 0;
export const VOID_PREDICTION_POINTS = 0;

// Bonuses are derived from community lean and personal streaks only — never odds,
// wagers, or money (see the legal note in README.md).
export const UNDERDOG_BONUS = 2;
export const STREAK_BONUS = 1;
export const STREAK_MIN = 3;
