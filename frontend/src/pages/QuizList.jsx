import { useState, useEffect } from 'react';
import { getQuizzes } from '../services/api';
import QuizCard from '../components/QuizCard';
import { getUser } from '../utils/auth';

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');
  const user = getUser();

  useEffect(() => {
    (async () => {
      try {
        const res = await getQuizzes();
        setQuizzes(res.data.data.quizzes);
      } catch (err) {
        setError('Failed to load quizzes. Is the server running?');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = quizzes.filter((q) =>
    q.title?.toLowerCase().includes(search.toLowerCase()) ||
    q.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="quizlist-hero">
        <div className="quizlist-hero-text">
          <h1 className="page-title">
            Hello, <span className="accent-text">{user?.name?.split(' ')[0] || 'Quizzer'}</span> 👋
          </h1>
          <p className="page-subtitle">Pick a quiz and put your knowledge to the test.</p>
        </div>
        <div className="search-wrap">
          <input
            className="search-input"
            type="text"
            placeholder="Search quizzes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="search-icon">⌕</span>
        </div>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="loader" />
          <p>Loading quizzes…</p>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>{search ? 'No quizzes match your search.' : 'No quizzes available yet.'}</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="quiz-grid">
          {filtered.map((quiz, i) => (
            <QuizCard key={quiz._id} quiz={quiz} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
