import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="landing-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">SPEED • FOCUS • ACCURACY</span>
          <h1>How fast can<br /><span>you type?</span></h1>
          <p>Twenty letters. One keyboard. No room for hesitation. Beat your best time and climb the leaderboard.</p>
          <Link className="button button-primary large" to={user ? '/game' : '/login'}>{user ? 'Start challenge' : 'Get started'}</Link>
        </div>
        <div className="hero-card">
          <div className="mini-label">NEXT LETTER</div>
          <div className="hero-letter">K</div>
          <div className="hero-progress"><span /><span /><span /><span /><span /></div>
          <div className="hero-card-footer"><span>10 / 20</span><strong>08.42s</strong></div>
        </div>
      </section>
    </div>
  );
}
