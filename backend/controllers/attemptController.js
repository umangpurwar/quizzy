// attempt controller logic

const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const submitAttempt = async (req, res, next) => {
  try {
    const { quizId, answers } = req.body;
    const userId = req.user._id;

    const quiz = await Quiz.findOne({ _id: quizId, isActive: true });

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found or is no longer active.');
    }

    const totalQuestions = quiz.questions.length;

    if (!Array.isArray(answers)) {
      return errorResponse(res, 400, 'Answers must be an array of option indices.');
    }

    if (answers.length !== totalQuestions) {
      return errorResponse(
        res,
        400,
        `Expected ${totalQuestions} answers for this quiz, but received ${answers.length}.`
      );
    }

    for (let i = 0; i < answers.length; i++) {
      if (typeof answers[i] !== 'number' || answers[i] < 0 || answers[i] > 3) {
        return errorResponse(
          res,
          400,
          `Answer at index ${i} is invalid. Must be a number between 0 and 3.`
        );
      }
    }

    let score = 0;
    const questionResults = quiz.questions.map((question, index) => {
      const isCorrect = answers[index] === question.correctAnswer;
      if (isCorrect) score++;

      return {
        questionIndex: index,
        questionText: question.questionText,
        selectedAnswer: answers[index],
        selectedAnswerText: question.options[answers[index]],
        correctAnswer: question.correctAnswer,
        correctAnswerText: question.options[question.correctAnswer],
        isCorrect,
      };
    });

    const attempt = await Attempt.create({
      userId,
      quizId,
      answers,
      score,
      totalQuestions,
    });

    await User.findByIdAndUpdate(
      userId,
      { $inc: { totalScore: score } },
      { new: true }
    );

    const percentage = Math.round((score / totalQuestions) * 100);

    return successResponse(res, 201, 'Quiz attempt submitted successfully', {
      attempt: {
        id: attempt._id,
        quizId,
        quizTitle: quiz.title,
        score,
        totalQuestions,
        percentage,
        submittedAt: attempt.createdAt,
      },
      results: questionResults,
    });
  } catch (error) {
    next(error);
  }
};

const getMyAttempts = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ userId: req.user._id })
      .populate('quizId', 'title description')
      .sort({ createdAt: -1 });

    const formattedAttempts = attempts.map((a) => ({
      id: a._id,
      quiz: a.quizId,
      score: a.score,
      totalQuestions: a.totalQuestions,
      percentage: Math.round((a.score / a.totalQuestions) * 100),
      attemptedAt: a.createdAt,
    }));

    return successResponse(res, 200, 'Your attempts fetched successfully', {
      count: formattedAttempts.length,
      attempts: formattedAttempts,
    });
  } catch (error) {
    next(error);
  }
};

const getAttemptsByQuiz = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ quizId: req.params.quizId })
      .populate('userId', 'name email')
      .sort({ score: -1 });

    return successResponse(res, 200, 'Quiz attempts fetched successfully', {
      count: attempts.length,
      attempts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitAttempt, getMyAttempts, getAttemptsByQuiz };