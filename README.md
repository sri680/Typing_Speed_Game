# TypeRush — Full-Stack Typing Speed Game

A clean full-stack typing challenge built to demonstrate frontend engineering, backend/API design, authentication, database modeling, validation, testing, and Docker-based local development.

## Features

- Register and login with secure password hashing and JWT authentication
- 20 randomly generated alphabet challenge
- One character displayed at a time
- Correct key advances the challenge
- Incorrect key adds a 0.5 second penalty and does not advance
- Accurate timer starting from 0 seconds
- Progress indicator (`10 / 20`)
- Local best-score persistence using `localStorage`
- Success when a new personal best is achieved; otherwise Try Again
- Game result persistence in PostgreSQL
- Authenticated personal game history
- Global leaderboard ordered by best time
- GraphQL Yoga API
- Prisma ORM and migration
- Bun + TypeScript backend
- Responsive React + TypeScript frontend
- Backend unit tests for validation/auth logic
- Docker Compose for PostgreSQL, backend, and frontend

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- graphql-request
- CSS with responsive design

### Backend

- Bun
- TypeScript
- GraphQL Yoga
- Prisma
- PostgreSQL
- JWT (`jose`)
- Bun Argon2id password hashing
- Bun Test

### Infrastructure

- Docker Compose
- PostgreSQL 16

## Project Structure

```text
typing-speed-game/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── graphql/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── prisma.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── graphql/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

For local development without Dockerized application services:

- Bun 1.x
- Node.js 20+ and npm
- Docker Desktop / Docker Engine

The Docker Compose workflow only requires Docker.

## Option A — Run everything with Docker Compose

From the project root:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- GraphQL API: http://localhost:4000/graphql

The first startup installs dependencies, generates Prisma Client, applies migrations, and starts both applications.

Stop the services:

```bash
docker compose down
```

Stop and remove database data too:

```bash
docker compose down -v
```

## Option B — Run PostgreSQL in Docker and applications locally

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Copy the environment examples:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Install backend dependencies:

```bash
cd backend
bun install
bunx prisma generate
bunx prisma migrate deploy
bun run dev
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:4000/graphql

## Environment Variables

Backend:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/typing_game?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=4000
CLIENT_URL="http://localhost:5173"
```

Frontend:

```env
VITE_GRAPHQL_URL="http://localhost:4000/graphql"
```

Use a long random secret for `JWT_SECRET` outside local development. Never commit `.env` files.

## Database

The Prisma schema contains two models:

### User

Stores the account, normalized email, password hash, and creation timestamp.

### GameResult

Stores:

- user ID
- completion time
- correct characters
- wrong attempts
- penalty time
- creation timestamp

A game result belongs to exactly one user through a foreign key.

The best score is derived with `MIN(completionTime)` rather than stored redundantly. This keeps the source of truth in game results and avoids synchronization bugs.

## GraphQL API

Endpoint:

```text
POST http://localhost:4000/graphql
```

### Mutations

```graphql
register(username: String!, email: String!, password: String!): AuthPayload!
login(email: String!, password: String!): AuthPayload!
saveGameResult(
  completionTime: Float!
  correctCharacters: Int!
  wrongAttempts: Int!
  penaltyTime: Float!
): GameResult!
```

### Queries

```graphql
me: User
myGameHistory: [GameResult!]!
myBestScore: Float
leaderboard: [LeaderboardEntry!]!
```

Authenticated requests must send:

```text
Authorization: Bearer <JWT>
```

The `userId` is intentionally not accepted by `saveGameResult`. The backend obtains the user ID from the verified JWT, preventing a client from submitting a result on behalf of another user.

## Authentication Design

1. Registration validates username, email, and password.
2. Password is hashed with Bun's Argon2id implementation.
3. Login verifies the hash and issues a JWT valid for seven days.
4. GraphQL context extracts and verifies the JWT.
5. Private queries/mutations require the authenticated user ID from that context.
6. Users can only access their own history and best score.

## Game Logic

Each game generates exactly 20 random letters.

For each keyboard event:

- Non-alphabet keys are ignored.
- The key is normalized to uppercase.
- Correct key: advance to the next character.
- Wrong key: remain on the same character and add one wrong attempt.
- Each wrong attempt adds `0.5s` to the final score.

The final score is:

```text
completion time = actual typing duration + (wrong attempts × 0.5)
```

A lower score is better.

The frontend keeps the local personal best in `localStorage` so it survives page refreshes.

## Validation

Backend validation rejects:

- Invalid score numbers
- Completion time outside a reasonable range
- Completed games without exactly 20 correct characters
- Negative/non-integer wrong-attempt counts
- Penalty values that do not equal `wrongAttempts × 0.5`
- Completion time lower than penalty time

The frontend also ignores non-alphabet keyboard input and keeps focus on the hidden input during gameplay.

## Testing

Run backend tests:

```bash
cd backend
bun test
```

The included tests cover important validation and authentication behavior, including:

- Correct game-result validation
- Exactly 20 correct characters
- Incorrect penalty calculations
- Email normalization
- Registration password validation

For the required PostgreSQL integration test, start PostgreSQL first and run:

```bash
cd backend
bun run test:integration
```

The integration test creates a temporary test user, writes real `GameResult` rows to PostgreSQL, verifies the best-score query and history, checks leaderboard aggregation, and cleans up its rows afterward.

## Technical Decisions

### Why GraphQL Yoga?

It provides a lightweight GraphQL server with a clean schema/resolver model and fits the assignment requirement without adding an unnecessary framework layer.

### Why Prisma?

Prisma provides type-safe database access, migrations, relationships, and a clear schema suitable for the small relational domain.

### Why JWT?

JWT keeps authentication stateless at the API layer and allows the backend to identify the current user without trusting a client-provided user ID.

### Why localStorage for the local best score?

The assignment explicitly asks for local high-score persistence. `localStorage` survives browser refreshes without requiring another database round trip.

### Why React state instead of Redux?

The game has a small, localized state model. React state, refs, and a small authentication context provide sufficient separation without introducing unnecessary global state management.

### Why a hidden input?

A hidden focused input provides reliable keyboard event handling while allowing the game UI to remain visually clean. The game re-focuses the input after accidental blur.

## Trade-offs

The client calculates the typing duration because the challenge happens in the browser. The backend validates the submitted result's structure and penalty calculation, but a browser client can still falsify elapsed time. A server-issued challenge with signed events could prevent this, but it would add complexity beyond the assignment's required scope.

The leaderboard derives each user's best score from their game results. This is simple and consistent for the expected assignment scale. For a large production system, an indexed aggregate/materialized view or cached leaderboard could be considered.

## Out of Scope

The implementation intentionally does not include optional bonus features such as Redis, GraphQL subscriptions, MongoDB activity logging, difficulty levels, social login, email verification, or CI/CD. The goal is to deliver a complete and maintainable core solution without over-engineering.


## 5–10 Minute Demo Walkthrough

For the submission video, demonstrate the application in this order:

1. Show the project structure and explain the frontend/backend/database separation.
2. Register a new account and explain password hashing + JWT authentication.
3. Start a typing challenge and demonstrate correct input, progress, timer, and an incorrect key causing the 0.5s penalty.
4. Finish all 20 characters and explain the final score and local best-score comparison.
5. Refresh the page to demonstrate local best-score persistence.
6. Open History and explain that results come from PostgreSQL through GraphQL.
7. Open Leaderboard and explain that each player's best time is derived from game results and sorted ascending.
8. Briefly show the GraphQL schema, Prisma schema/migration, validation service, and PostgreSQL integration test.
9. Finish by explaining why optional features such as Redis/subscriptions were intentionally not added.
