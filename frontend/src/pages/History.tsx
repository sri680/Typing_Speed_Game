import { useEffect, useState } from 'react';
import { getClient } from '../lib/graphql';
import { HISTORY_QUERY } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';

interface Result { id: string; completionTime: number; correctCharacters: number; wrongAttempts: number; penaltyTime: number; createdAt: string; }

export default function History() {
  const { token } = useAuth();
  const [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!token) return;
    getClient(token).request<{ myGameHistory: Result[] }>(HISTORY_QUERY)
      .then(data => setResults(data.myGameHistory))
      .catch(err => setError(err instanceof Error ? err.message : 'Could not load history.'));
  }, [token]);

  return (
    <div className="content-page">
      <div className="page-heading"><div><span className="eyebrow">YOUR RESULTS</span><h1>Game history</h1></div><div className="count-pill">{results.length} games</div></div>
      {error && <div className="alert">{error}</div>}
      <div className="table-card">
        <div className="table-head"><span>Time</span><span>Wrong</span><span>Penalty</span><span>Date</span></div>
        {results.length === 0 ? <div className="empty">No completed games yet. Play your first challenge.</div> : results.map(result => (
          <div className="table-row" key={result.id}>
            <strong>{result.completionTime.toFixed(2)}s</strong><span>{result.wrongAttempts}</span><span>{result.penaltyTime.toFixed(1)}s</span><span>{new Date(result.createdAt).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
