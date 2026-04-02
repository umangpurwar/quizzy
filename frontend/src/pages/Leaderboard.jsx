import { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/api';
import { getUser } from '../utils/auth';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const currentUser = getUser();

  useEffect(() => {
    (async () => {
      try {
        const res = await getLeaderboard();
        setEntries(res.data?.data?.leaderboard || []);
      } catch {
        setError('Failed to load leaderboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const top3    = entries.slice(0, 3);
  const rest    = entries.slice(3);

  return (
    <div className="page leaderboard-page">
      <div className="lb-header">
        <h1 className="page-title">🏆 Leaderboard</h1>
        <p className="page-subtitle">Top performers across all quizzes</p>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="loader" />
          <p>Loading scores…</p>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && entries.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No entries yet. Be the first!</p>
        </div>
      )}

      {!loading && !error && entries.length > 0 && (
        <>
          {/* Podium */}
          {top3.length >= 3 && (
            <div className="podium">
              {/* 2nd */}
              <div className="podium-col podium-2">
                <div className="podium-avatar">🥈</div>
                <div className="podium-name">{top3[1]?.user?.name || top3[1]?.name || 'Player'}</div>
                <div className="podium-score">{top3[1]?.totalScore ?? top3[1]?.score ?? '—'}</div>
                <div className="podium-block" style={{ height: '80px' }}>2</div>
              </div>
              {/* 1st */}
              <div className="podium-col podium-1">
                <div className="podium-avatar">🥇</div>
                <div className="podium-name">{top3[0]?.user?.name || top3[0]?.name || 'Player'}</div>
                <div className="podium-score">{top3[0]?.totalScore ?? top3[0]?.score ?? '—'}</div>
                <div className="podium-block" style={{ height: '110px' }}>1</div>
              </div>
              {/* 3rd */}
              <div className="podium-col podium-3">
                <div className="podium-avatar">🥉</div>
                <div className="podium-name">{top3[2]?.user?.name || top3[2]?.name || 'Player'}</div>
                <div className="podium-score">{top3[2]?.totalScore ?? top3[2]?.score ?? '—'}</div>
                <div className="podium-block" style={{ height: '60px' }}>3</div>
              </div>
            </div>
          )}

          {/* Full table */}
          <div className="lb-table-wrap">
            <table className="lb-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Player</th>
                  <th>Quizzes</th>
                  <th>Score</th>
                  <th>Avg %</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, i) => {
                  const name       = entry.user?.name || entry.name || 'Anonymous';
                  const userId     = entry.user?._id  || entry.userId || entry.id || entry._id;
                  const isMe       = userId && currentUser?.id && userId === currentUser.id;
                  const score      = entry.totalScore  ?? entry.score ?? 0;
                  const quizCount  = entry.quizCount   ?? entry.attempts ?? '—';
                  const avgPct     = entry.averageScore != null
                    ? `${Math.round(entry.averageScore)}%`
                    : entry.percentage != null
                    ? `${Math.round(entry.percentage)}%`
                    : '—';

                  return (
                    <tr key={i} className={isMe ? 'lb-row-me' : ''}>
                      <td className="lb-rank">
                        {MEDALS[i] || <span className="lb-rank-num">{i + 1}</span>}
                      </td>
                      <td className="lb-player">
                        <span className="lb-avatar">{name[0]?.toUpperCase()}</span>
                        {name}
                        {isMe && <span className="lb-you-tag">You</span>}
                      </td>
                      <td>{quizCount}</td>
                      <td className="lb-score">{score}</td>
                      <td>{avgPct}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
