export const REGISTER_MUTATION = `
  mutation Register($username: String!, $email: String!, $password: String!) {
    register(username: $username, email: $email, password: $password) {
      token
      user { id username email createdAt }
    }
  }
`;

export const LOGIN_MUTATION = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user { id username email createdAt }
    }
  }
`;

export const ME_QUERY = `
  query Me {
    me { id username email createdAt }
  }
`;

export const SAVE_GAME_MUTATION = `
  mutation SaveGame(
    $completionTime: Float!
    $correctCharacters: Int!
    $wrongAttempts: Int!
    $penaltyTime: Float!
  ) {
    saveGameResult(
      completionTime: $completionTime
      correctCharacters: $correctCharacters
      wrongAttempts: $wrongAttempts
      penaltyTime: $penaltyTime
    ) {
      id completionTime correctCharacters wrongAttempts penaltyTime createdAt
    }
  }
`;

export const HISTORY_QUERY = `
  query History {
    myGameHistory {
      id completionTime correctCharacters wrongAttempts penaltyTime createdAt
    }
  }
`;

export const BEST_SCORE_QUERY = `
  query BestScore { myBestScore }
`;

export const LEADERBOARD_QUERY = `
  query Leaderboard {
    leaderboard { rank userId player bestTime }
  }
`;
