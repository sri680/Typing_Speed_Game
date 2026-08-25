import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { PrismaClient } from '@prisma/client';
import { getBestScore, getGameHistory, getLeaderboard, saveGameResult } from '../src/services/game.service';

const databaseUrl = process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL;
const shouldRun = Boolean(databaseUrl);
const prisma = new PrismaClient({ datasourceUrl: databaseUrl });

const suite = shouldRun ? describe : describe.skip;

suite('PostgreSQL integration: game results', () => {
  let userId = '';
  const email = `integration-${Date.now()}@example.com`;

  beforeAll(async () => {
    await prisma.$connect();
    const user = await prisma.user.create({
      data: {
        username: 'Integration Player',
        email,
        passwordHash: 'integration-test-hash',
      },
    });
    userId = user.id;
  });

  afterAll(async () => {
    if (userId) {
      await prisma.gameResult.deleteMany({ where: { userId } });
      await prisma.user.delete({ where: { id: userId } });
    }
    await prisma.$disconnect();
  });

  test('persists a completed game and retrieves the best score/history', async () => {
    await saveGameResult(userId, {
      completionTime: 10.5,
      correctCharacters: 20,
      wrongAttempts: 2,
      penaltyTime: 1,
    });

    await saveGameResult(userId, {
      completionTime: 8.25,
      correctCharacters: 20,
      wrongAttempts: 0,
      penaltyTime: 0,
    });

    expect(await getBestScore(userId)).toBe(8.25);
    expect((await getGameHistory(userId))).toHaveLength(2);

    const leaderboard = await getLeaderboard();
    const entry = leaderboard.find((item) => item.userId === userId);
    expect(entry?.bestTime).toBe(8.25);
  });
});
