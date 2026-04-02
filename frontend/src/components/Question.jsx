export default function Question({ question, questionNumber, total, selectedAnswer, onAnswer }) {
  return (
    <div className="question-block">
      <div className="question-progress">
        <div className="progress-text">
          Question <strong>{questionNumber}</strong> of <strong>{total}</strong>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${(questionNumber / total) * 100}%` }}
          />
        </div>
      </div>

      <h2 className="question-text">{question.questionText || question.text || question.question}</h2>

      <div className="options-grid">
        {question.options.map((option, idx) => {
          const optionValue = typeof option === 'object' ? option.text || option.value : option;
          const optionId    = typeof option === 'object' ? option._id || idx : idx;
          const isSelected  = selectedAnswer === optionId || selectedAnswer === optionValue;

          return (
            <button
              key={idx}
              className={`option-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => onAnswer(question._id || question.id, optionId)}
            >
              <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
              <span className="option-text">{optionValue}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
