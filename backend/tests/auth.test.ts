import { describe, expect, test } from 'bun:test';
import { validateRegistration, normalizeEmail } from '../src/services/auth.service';

describe('authentication validation', () => {
  test('normalizes email', () => {
    expect(normalizeEmail('  USER@Example.COM ')).toBe('user@example.com');
  });

  test('rejects a short password', () => {
    expect(() => validateRegistration('Alex', 'alex@example.com', '123')).toThrow();
  });

  test('accepts valid registration data', () => {
    expect(() => validateRegistration('Alex', 'alex@example.com', 'password123')).not.toThrow();
  });
});
