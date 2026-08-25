import { prisma } from '../prisma';
import { hashPassword, verifyPassword } from '../utils/password';
import { createToken } from '../utils/jwt';

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateRegistration(username: string, email: string, password: string): void {
  if (username.trim().length < 2 || username.trim().length > 30) {
    throw new Error('Username must be between 2 and 30 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new Error('Please provide a valid email address.');
  }
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters.');
  }
}

export async function register(username: string, email: string, password: string) {
  validateRegistration(username, email, password);
  const normalizedEmail = normalizeEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) throw new Error('An account with this email already exists.');

  const user = await prisma.user.create({
    data: {
      username: username.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
    },
  });

  return { token: await createToken(user.id), user };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new Error('Invalid email or password.');
  }
  return { token: await createToken(user.id), user };
}
