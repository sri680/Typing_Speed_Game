import { useEffect, useState } from 'react';
import { getClient } from '../lib/graphql';
import { LEADERBOARD_QUERY } from '../graphql/operations';

interface Entry { rank: number; userId: string; player: string; bestTime: number; }

export default function Leaderboard() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    getClient().request<{ leaderboard: Entry[] }>(LEADERBOARD_QUERY)
      .then(data => setEntries(data.leaderboard))
      .catch(err => setError(err instanceof Error ? err.message : 'Could not load leaderboard.'));
  }, []);

  return (
    <div className="content-page narrow">
      <div className="page-heading"><div><span className="eyebrow">GLOBAL RANKINGS</span><h1>Leaderboard</h1></div></div>
      {error && <div className="alert">{error}</div>}
      <div className="leaderboard-card">
        <div className="leader-head"><span>Rank</span><span>Player</span><span>Best time</span></div>
        {entries.length === 0 ? <div className="empty">No scores yet. Be the first!</div> : entries.map(entry => (
          <div className="leader-row" key={entry.userId}>
            <span className={`rank ${entry.rank <= 3 ? 'top-rank' : ''}`}>{entry.rank}</span><strong>{entry.player}</strong><span>{entry.bestTime.toFixed(2)}s</span>
          </div>
        ))}
      </div>
    </div>
  );
}
