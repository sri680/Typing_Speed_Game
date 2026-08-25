export const typeDefs = /* GraphQL */ `
  type User {
    id: ID!
    username: String!
    email: String!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type GameResult {
    id: ID!
    userId: ID!
    completionTime: Float!
    correctCharacters: Int!
    wrongAttempts: Int!
    penaltyTime: Float!
    createdAt: String!
  }

  type LeaderboardEntry {
    rank: Int!
    userId: ID!
    player: String!
    bestTime: Float!
  }

  type Query {
    me: User
    myGameHistory: [GameResult!]!
    myBestScore: Float
    leaderboard: [LeaderboardEntry!]!
  }

  type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    saveGameResult(
      completionTime: Float!
      correctCharacters: Int!
      wrongAttempts: Int!
      penaltyTime: Float!
    ): GameResult!
  }
`;
