import { prisma } from '../prisma';

export interface SaveGameInput {
  completionTime: number;
  correctCharacters: number;
  wrongAttempts: number;
  penaltyTime: number;
}

export function calculateFinalScore(typingTime: number, wrongAttempts: number): number {
  if (!Number.isFinite(typingTime) || typingTime < 0 || !Number.isInteger(wrongAttempts) || wrongAttempts < 0) {
    throw new Error('Invalid score inputs.');
  }
  return typingTime + wrongAttempts * 0.5;
}

export function isBetterScore(candidate: number, previous: number | null): boolean {
  return previous === null || candidate < previous;
}

export function validateGameResult(input: SaveGameInput): void {
  const values = [input.completionTime, input.penaltyTime];
  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error('Score values must be valid numbers.');
  }
  if (input.completionTime <= 0 || input.completionTime > 3600) {
    throw new Error('Completion time must be between 0 and 3600 seconds.');
  }
  if (input.correctCharacters !== 20) {
    throw new Error('A completed game must contain exactly 20 correct characters.');
  }
  if (!Number.isInteger(input.wrongAttempts) || input.wrongAttempts < 0) {
    throw new Error('Wrong attempts must be a non-negative integer.');
  }
  if (input.penaltyTime < 0 || Math.abs(input.penaltyTime - input.wrongAttempts * 0.5) > 0.001) {
    throw new Error('Penalty time does not match wrong attempts.');
  }
  if (input.completionTime < input.penaltyTime) {
    throw new Error('Completion time cannot be less than penalty time.');
  }
}

export async function saveGameResult(userId: string, input: SaveGameInput) {
  validateGameResult(input);
  return prisma.gameResult.create({ data: { userId, ...input } });
}

export async function getGameHistory(userId: string) {
  return prisma.gameResult.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function getBestScore(userId: string) {
  const best = await prisma.gameResult.aggregate({
    where: { userId },
    _min: { completionTime: true },
  });
  return best._min.completionTime;
}

export async function getLeaderboard() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      gameResults: { select: { completionTime: true } },
    },
  });

  return users
    .map((user) => ({
      userId: user.id,
      player: user.username,
      bestTime: user.gameResults.reduce<number | null>(
        (best, game) => best === null ? game.completionTime : Math.min(best, game.completionTime),
        null,
      ),
    }))
    .filter((entry): entry is { userId: string; player: string; bestTime: number } => entry.bestTime !== null)
    .sort((a, b) => a.bestTime - b.bestTime)
    .slice(0, 50)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
