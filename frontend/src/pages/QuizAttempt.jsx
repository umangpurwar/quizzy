import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuizById, submitAttempt } from '../services/api';
import Question from '../components/Question';

const formatTime = (totalSeconds) => {
  if (totalSeconds == null || totalSeconds < 0) return '00:00';
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export default function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const storageKey = `quiz-timer-${id}`;

  const [quiz, setQuiz] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [exitPrompted, setExitPrompted] = useState(false);
  const [autoSubmitAttempted, setAutoSubmitAttempted] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await getQuizById(id);
        setQuiz(res.data.data.quiz || res.data?.quiz || res.data);
      } catch {
        setError('Failed to load quiz.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  useEffect(() => {
    if (!quiz || quiz.timeLimit == null) {
      return undefined;
    }

    const stored = sessionStorage.getItem(storageKey);
    let endsAt = null;

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.duration === quiz.timeLimit && parsed?.endsAt) {
          endsAt = parsed.endsAt;
        }
      } catch {
        endsAt = null;
      }
    }

    if (!endsAt) {
      endsAt = Date.now() + quiz.timeLimit * 1000;
      sessionStorage.setItem(storageKey, JSON.stringify({ endsAt, duration: quiz.timeLimit }));
    }

    const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    setTimeLeft(remaining);

    return undefined;
  }, [quiz, id, storageKey]);

  useEffect(() => {
    if (timeLeft == null || timeLeft <= 0 || submitting || hasSubmitted) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev == null || prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [timeLeft, submitting, hasSubmitted]);

  useEffect(() => {
    if (timeLeft === 0 && !submitting && !hasSubmitted && !autoSubmitAttempted) {
      setAutoSubmitAttempted(true);
      handleSubmit(true);
    }
  }, [timeLeft, submitting, hasSubmitted, autoSubmitAttempted]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (hasSubmitted || submitting || exitPrompted) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasSubmitted, submitting, exitPrompted]);

  if (loading) {
    return (
      <div className="page loading-state">
        <div className="loader" />
        <p>Loading quiz…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  if (!quiz || !quiz.questions) {
  return <div className="page">Invalid quiz data</div>;
}

  const questions = quiz.questions || [];
  const question = questions[currentIdx];
  const isLast = currentIdx === questions.length - 1;
  const answered = questions.filter((q) => answers[q._id || q.id] != null).length;

  const handleAnswer = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((i) => i - 1);
    }
  };

  const handleBack = () => {
    if (window.confirm('Are you sure you want to leave this quiz?')) {
      setExitPrompted(true);
      sessionStorage.removeItem(storageKey);
      navigate('/quizzes');
    }
  };

  async function handleSubmit(auto = false) {
    if (hasSubmitted || submitting) return;

    if (!auto && answered < questions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    const answersArray = questions.map((q) => {
      const value = answers[q._id || q.id];
      return value == null ? null : Number(value);
    });

    const hasUnanswered = answersArray.some((v) => v == null);
    if (hasUnanswered && !auto) {
      setError('Please answer all questions before submitting.');
      return;
    }

    const finalAnswers = answersArray.map((v) => (v == null ? 0 : v));
    const hasInvalid = finalAnswers.some(
      (v) => !Number.isInteger(v) || v < 0 || v > 3
    );
    if (hasInvalid) {
      setError('Please ensure all answers are valid.');
      return;
    }

    setSubmitting(true);
    setHasSubmitted(true);

    try {
      const res = await submitAttempt({
        quizId: quiz._id,
        answers: finalAnswers,
      });

      sessionStorage.removeItem(storageKey);
      navigate('/result', {
        state: {
          result: res.data?.data || res.data,
          quizTitle: quiz.title,
          total: questions.length,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed.');
      setSubmitting(false);
      setHasSubmitted(false);
    }
  };


  return (
    <div className="page attempt-page">
      <div className="attempt-header">
        <button className="btn-ghost" onClick={handleBack}>
          ← Exit Quiz
        </button>

        <div className="attempt-title-wrap">
          <h1 className="attempt-title">{quiz.title}</h1>
          {quiz.timeLimit != null && (
            <div className="attempt-timer">Time left: {formatTime(timeLeft ?? quiz.timeLimit)}</div>
          )}
        </div>

        <div className="attempt-progress-chip">
          {answered}/{questions.length} answered
        </div>
      </div>

      <div className="dot-nav">
        {questions.map((q, i) => (
          <button
            key={i}
            className={`dot ${i === currentIdx ? 'dot-current' : ''} ${
              answers[q._id || q.id] != null ? 'dot-answered' : ''
            }`}
            onClick={() => setCurrentIdx(i)}
          />
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="question-wrap">
        <Question
          question={question}
          questionNumber={currentIdx + 1}
          total={questions.length}
          selectedAnswer={answers[question._id || question.id]}
          onAnswer={handleAnswer}
        />
      </div>

      <div className="attempt-nav">
        <button
          className="btn-secondary"
          onClick={handlePrev}
          disabled={currentIdx === 0}
        >
          ← Previous
        </button>

        {!isLast ? (
          <button className="btn-primary" onClick={handleNext}>
            Next →
          </button>
        ) : (
          <button
            className="btn-submit"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? <span className="spinner" /> : '✓ Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
}
