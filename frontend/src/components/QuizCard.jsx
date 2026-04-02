import { useNavigate } from 'react-router-dom';

export default function QuizCard({ quiz, index }) {
  const navigate = useNavigate();

  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];
  const accent = colors[index % colors.length];

  return (
    <div
      className="quiz-card"
      style={{ '--card-accent': accent }}
      onClick={() => navigate(`/quizzes/${quiz._id}`)}
    >
      <div className="quiz-card-accent-bar" />
      <div className="quiz-card-body">
        <div className="quiz-card-index">#{String(index + 1).padStart(2, '0')}</div>
        <h3 className="quiz-card-title">{quiz.title}</h3>
        {quiz.description && (
          <p className="quiz-card-desc">{quiz.description}</p>
        )}
        <div className="quiz-card-meta">
          {quiz.questions?.length != null && (
            <span className="quiz-meta-tag">{quiz.questions.length} questions</span>
          )}
          {quiz.category && (
            <span className="quiz-meta-tag">{quiz.category}</span>
          )}
          {quiz.difficulty && (
            <span className={`quiz-meta-tag difficulty-${quiz.difficulty.toLowerCase()}`}>
              {quiz.difficulty}
            </span>
          )}
        </div>
      </div>
      <div className="quiz-card-arrow">→</div>
    </div>
  );
}
