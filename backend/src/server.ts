import { createYoga } from 'graphql-yoga';
import { schema, createContext } from './graphql/schema';
import { prisma } from './prisma';

const port = Number(process.env.PORT ?? 4000);
const clientUrl = process.env.CLIENT_URL ?? 'http://localhost:5173';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set and contain at least 32 characters.');
  process.exit(1);
}

const yoga = createYoga({
  schema,
  graphqlEndpoint: '/graphql',
  context: ({ request }) => createContext(request),
  cors: {
    origin: clientUrl,
    credentials: true,
  },
  maskedErrors: false,
});

const server = Bun.serve({
  port,
  fetch: yoga,
});

console.log(`GraphQL API running at http://localhost:${server.port}/graphql`);

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
