import { useCallback, useEffect, useRef, useState } from 'react';
import { getClient } from '../lib/graphql';
import { SAVE_GAME_MUTATION } from '../graphql/operations';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/StatCard';

const TOTAL = 20;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

type GameStatus = 'idle' | 'playing' | 'finished';

function createChallenge() {
  return Array.from({ length: TOTAL }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]);
}

export default function Game() {
  const { token } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [characters, setCharacters] = useState<string[]>(createChallenge);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [bestScore, setBestScore] = useState<number | null>(() => {
    const stored = localStorage.getItem('typing_best_score');
    return stored ? Number(stored) : null;
  });
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [saveError, setSaveError] = useState('');
  const startTimeRef = useRef<number | null>(null);
  const wrongAttemptsRef = useRef(0);

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      if (startTimeRef.current !== null) setElapsed((Date.now() - startTimeRef.current) / 1000);
    }, 50);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status === 'playing') focusInput();
  }, [status, focusInput]);

  function startGame() {
    setCharacters(createChallenge());
    setIndex(0);
    setElapsed(0);
    setWrongAttempts(0);
    wrongAttemptsRef.current = 0;
    setFinalScore(null);
    setIsNewBest(false);
    setSaveError('');
    startTimeRef.current = Date.now();
    setStatus('playing');
  }

  const finishGame = useCallback(async (wrongCount: number) => {
    const start = startTimeRef.current;
    if (start === null) return;
    const typingTime = (Date.now() - start) / 1000;
    const penaltyTime = wrongCount * 0.5;
    const score = typingTime + penaltyTime;
    setElapsed(typingTime);
    setFinalScore(score);
    setStatus('finished');
    startTimeRef.current = null;

    const previousBest = bestScore;
    const newBest = previousBest === null || score < previousBest;
    setIsNewBest(newBest);
    if (newBest) {
      setBestScore(score);
      localStorage.setItem('typing_best_score', score.toString());
    }

    if (token) {
      try {
        await getClient(token).request(SAVE_GAME_MUTATION, {
          completionTime: Number(score.toFixed(3)),
          correctCharacters: TOTAL,
          wrongAttempts: wrongCount,
          penaltyTime: Number(penaltyTime.toFixed(3)),
        });
      } catch (error) {
        setSaveError(error instanceof Error ? error.message : 'Could not save this result.');
      }
    }
  }, [bestScore, token]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (status !== 'playing') return;
    const key = event.key.toUpperCase();
    if (!/^[A-Z]$/.test(key)) return;
    event.preventDefault();

    if (key === characters[index]) {
      const nextIndex = index + 1;
      if (nextIndex === TOTAL) {
        void finishGame(wrongAttemptsRef.current);
      } else {
        setIndex(nextIndex);
      }
    } else {
      wrongAttemptsRef.current += 1;
      setWrongAttempts(wrongAttemptsRef.current);
    }
  }

  return (
    <div className="game-page">
      <section className="game-card" onClick={focusInput}>
        <div className="game-topline">
          <div><span className="eyebrow">TYPING CHALLENGE</span><h1>Type the letter.</h1></div>
          <div className="progress-badge">{status === 'finished' ? TOTAL : status === 'idle' ? 0 : index} / {TOTAL}</div>
        </div>

        <div className={`letter-display ${status === 'finished' ? 'complete' : ''}`}>
          {status === 'idle' ? 'Ready?' : status === 'finished' ? '✓' : characters[index]}
        </div>

        <input
          ref={inputRef}
          aria-label="Typing input"
          className="keyboard-input"
          onKeyDown={handleKeyDown}
          onBlur={() => status === 'playing' && window.setTimeout(focusInput, 0)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />

        <div className="stats-grid">
          <StatCard label="TIME" value={`${elapsed.toFixed(2)}s`} />
          <StatCard label="WRONG" value={String(wrongAttempts)} />
          <StatCard label="BEST" value={bestScore === null ? '—' : `${bestScore.toFixed(2)}s`} />
        </div>

        {status === 'idle' && <p className="instruction">Press start, then type the displayed letters. Wrong keys add 0.5 seconds.</p>}
        {status === 'playing' && <p className="instruction">Keyboard is focused. Type <strong>{characters[index]}</strong> to continue.</p>}

        {status === 'idle' && <button className="button button-primary large" onClick={startGame}>Start Challenge</button>}

        {status === 'finished' && (
          <div className="result-panel">
            <div className={`result-icon ${isNewBest ? 'success' : 'failure'}`}>{isNewBest ? '★' : '↻'}</div>
            <h2>{isNewBest ? 'New personal best!' : 'Try again.'}</h2>
            <p className="result-score">{finalScore?.toFixed(2)}s</p>
            <p className="muted">{isNewBest ? 'You beat your previous best score.' : `Your best is ${bestScore?.toFixed(2)}s.`}</p>
            {saveError && <div className="alert">Result could not be saved: {saveError}</div>}
            <button className="button button-primary large" onClick={startGame}>Play Again</button>
          </div>
        )}
      </section>
    </div>
  );
}
