import { prisma } from '../prisma';
import { register, login } from '../services/auth.service';
import { getBestScore, getGameHistory, getLeaderboard, saveGameResult } from '../services/game.service';
import type { Context } from './schema';

function requireUserId(context: Context): string {
  if (!context.userId) throw new Error('Authentication required.');
  return context.userId;
}

export const resolvers = {
  Query: {
    me: async (_parent: unknown, _args: unknown, context: Context) => {
      if (!context.userId) return null;
      return prisma.user.findUnique({ where: { id: context.userId } });
    },
    myGameHistory: (_parent: unknown, _args: unknown, context: Context) =>
      getGameHistory(requireUserId(context)),
    myBestScore: (_parent: unknown, _args: unknown, context: Context) =>
      getBestScore(requireUserId(context)),
    leaderboard: () => getLeaderboard(),
  },
  Mutation: {
    register: (_parent: unknown, args: { username: string; email: string; password: string }) =>
      register(args.username, args.email, args.password),
    login: (_parent: unknown, args: { email: string; password: string }) =>
      login(args.email, args.password),
    saveGameResult: (
      _parent: unknown,
      args: { completionTime: number; correctCharacters: number; wrongAttempts: number; penaltyTime: number },
      context: Context,
    ) => saveGameResult(requireUserId(context), args),
  },
  User: {
  createdAt: (user: { createdAt: Date }) =>
    user.createdAt.toISOString(),
},
  GameResult: {
  createdAt: (result: { createdAt: Date }) =>
    result.createdAt.toISOString(),
},
};
