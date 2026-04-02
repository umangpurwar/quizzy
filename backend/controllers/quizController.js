// quiz controller logic

const Quiz = require('../models/Quiz');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const createQuiz = async (req, res, next) => {
  try {
    const { title, description, questions, timeLimit } = req.body;

    if (timeLimit != null && (!Number.isInteger(timeLimit) || timeLimit <= 0)) {
      return errorResponse(res, 400, 'timeLimit must be a positive integer (seconds)');
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (q.correctAnswer < 0 || q.correctAnswer > 3) {
        return errorResponse(
          res, 400,
          `Question ${i + 1}: correctAnswer must be between 0 and 3 (inclusive)`
        );
      }
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        return errorResponse(
          res, 400,
          `Question ${i + 1}: must have exactly 4 options`
        );
      }
    }

    const quiz = await Quiz.create({
      title,
      description,
      questions,
      createdBy: req.user._id,
      timeLimit: timeLimit ?? null,
    });

    await quiz.populate('createdBy', 'name email');

    return successResponse(res, 201, 'Quiz created successfully', { quiz });
  } catch (error) {
    next(error);
  }
};

const getAllQuizzes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Quiz.countDocuments({ isActive: true });

    const quizzes = await Quiz.find({ isActive: true })
      .populate('createdBy', 'name email')
      .select('-questions.correctAnswer')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return successResponse(res, 200, 'Quizzes fetched successfully', {
      quizzes,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, isActive: true })
      .populate('createdBy', 'name email')
      .select('-questions.correctAnswer');

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found or is no longer active.');
    }

    return successResponse(res, 200, 'Quiz fetched successfully', { quiz });
  } catch (error) {
    next(error);
  }
};

const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found.');
    }

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return errorResponse(res, 403, 'You can only update quizzes you created.');
    }

    const { title, description, questions, isActive, timeLimit } = req.body;

    if (title) quiz.title = title;
    if (description) quiz.description = description;
    if (questions) quiz.questions = questions;
    if (typeof isActive === 'boolean') quiz.isActive = isActive;
    if (timeLimit !== undefined) {
      if (timeLimit != null && (!Number.isInteger(timeLimit) || timeLimit <= 0)) {
        return errorResponse(res, 400, 'timeLimit must be a positive integer (seconds)');
      }
      quiz.timeLimit = timeLimit;
    }

    await quiz.save();

    return successResponse(res, 200, 'Quiz updated successfully', { quiz });
  } catch (error) {
    next(error);
  }
};

const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return errorResponse(res, 404, 'Quiz not found.');
    }

    quiz.isActive = false;
    await quiz.save();

    return successResponse(res, 200, 'Quiz deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { createQuiz, getAllQuizzes, getQuizById, updateQuiz, deleteQuiz };