import { useLocation, useNavigate, Link } from 'react-router-dom';

export default function Result() {
  const { state }  = useLocation();
  const navigate   = useNavigate();

  // Guard: if user lands here without result data, redirect
  if (!state?.result) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-icon">🤔</div>
          <p>No result data found.</p>
          <Link to="/quizzes" className="btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
            Go to Quizzes
          </Link>
        </div>
      </div>
    );
  }

  const { result, quizTitle, total } = state;

  const payload = result || {};
  const attempt = payload.attempt || payload.data?.attempt || payload.result?.attempt || payload;
  const totalQuestions = attempt.totalQuestions ?? payload.totalQuestions ?? total ?? 0;

  const score        = attempt.score ?? payload.score ?? 0;
  const correct      = attempt.correct ?? payload.correct ?? score;
  const percentage   = attempt.percentage ?? payload.percentage
                     ?? (totalQuestions ? Math.round((correct / totalQuestions) * 100) : 0);
  const passed       = attempt.passed ?? payload.passed ?? percentage >= 50;
  const timeTaken    = attempt.timeTaken ?? payload.timeTaken;

  const getRank = (pct) => {
    if (pct >= 90) return { label: 'Outstanding!', emoji: '🏆', color: '#ffd93d' };
    if (pct >= 75) return { label: 'Great Job!',   emoji: '🎉', color: '#6bcb77' };
    if (pct >= 50) return { label: 'Good Effort',  emoji: '👍', color: '#4d96ff' };
    return              { label: 'Keep Trying',    emoji: '💪', color: '#ff6b6b' };
  };

  const rank = getRank(percentage);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (percentage / 100) * circumference;

  return (
    <div className="page result-page">
      <div className="result-card">
        <h1 className="result-quiz-title">{quizTitle || 'Quiz Complete'}</h1>

        {/* Circular progress */}
        <div className="result-circle-wrap">
          <svg className="result-circle" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
            <circle
              cx="60" cy="60" r={radius}
              fill="none"
              stroke={rank.color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              strokeDashoffset="0"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          </svg>
          <div className="result-circle-inner">
            <span className="result-percentage">{percentage}%</span>
            <span className="result-rank-emoji">{rank.emoji}</span>
          </div>
        </div>

        <div className="result-rank-label" style={{ color: rank.color }}>
          {rank.label}
        </div>

        <div className="result-stats">
          <div className="stat-box">
            <div className="stat-value">{correct}</div>
            <div className="stat-label">Correct</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{Math.max(totalQuestions - correct, 0)}</div>
            <div className="stat-label">Wrong</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{totalQuestions}</div>
            <div className="stat-label">Total</div>
          </div>
          {timeTaken != null && (
            <div className="stat-box">
              <div className="stat-value">{timeTaken}s</div>
              <div className="stat-label">Time</div>
            </div>
          )}
        </div>

        <div className={`result-badge ${passed ? 'badge-pass' : 'badge-fail'}`}>
          {passed ? '✓ Passed' : '✗ Not Passed'}
        </div>

        <div className="result-actions">
          <button className="btn-primary" onClick={() => navigate('/quizzes')}>
            Try Another Quiz
          </button>
          <button className="btn-secondary" onClick={() => navigate('/leaderboard')}>
            Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
