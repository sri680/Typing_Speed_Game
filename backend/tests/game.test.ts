import { describe, expect, test } from 'bun:test';
import { calculateFinalScore, isBetterScore, validateGameResult } from '../src/services/game.service';

describe('game result validation', () => {
  test('accepts a valid completed game', () => {
    expect(() => validateGameResult({
      completionTime: 9.5,
      correctCharacters: 20,
      wrongAttempts: 3,
      penaltyTime: 1.5,
    })).not.toThrow();
  });

  test('rejects a game with fewer than 20 correct characters', () => {
    expect(() => validateGameResult({
      completionTime: 9,
      correctCharacters: 19,
      wrongAttempts: 0,
      penaltyTime: 0,
    })).toThrow();
  });

  test('rejects incorrect penalty calculation', () => {
    expect(() => validateGameResult({
      completionTime: 9,
      correctCharacters: 20,
      wrongAttempts: 2,
      penaltyTime: 0.5,
    })).toThrow();
  });
});


test('calculates the final score with a 0.5 second penalty per wrong attempt', () => {
  expect(calculateFinalScore(8.42, 3)).toBeCloseTo(9.92, 2);
});

test('recognizes a lower completion time as a better score', () => {
  expect(isBetterScore(8.4, 9.1)).toBe(true);
  expect(isBetterScore(9.2, 9.1)).toBe(false);
  expect(isBetterScore(8.4, null)).toBe(true);
});
