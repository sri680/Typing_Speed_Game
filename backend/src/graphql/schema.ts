import { createSchema } from 'graphql-yoga';
import { typeDefs } from './typeDefs';
import { resolvers } from './resolvers';
import { getAuthUserId } from '../middleware/auth';

export interface Context {
  userId: string | null;
}

export const schema = createSchema({ typeDefs, resolvers });

export async function createContext(request: Request): Promise<Context> {
  return { userId: await getAuthUserId(request) };
}
