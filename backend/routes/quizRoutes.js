// quiz routes setup

const express = require('express');
const { body } = require('express-validator');

const {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const questionValidation = [
  body('questions')
    .isArray({ min: 1 }).withMessage('Questions must be a non-empty array'),

  body('questions.*.questionText')
    .trim()
    .notEmpty().withMessage('Each question must have questionText')
    .isLength({ min: 5 }).withMessage('Question text must be at least 5 characters'),

  body('questions.*.options')
    .isArray({ min: 4, max: 4 }).withMessage('Each question must have exactly 4 options'),

  body('questions.*.options.*')
    .trim()
    .notEmpty().withMessage('Each option must be a non-empty string'),

  body('questions.*.correctAnswer')
    .isInt({ min: 0, max: 3 }).withMessage('correctAnswer must be an integer between 0 and 3'),
];

const createQuizValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Quiz title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .trim()
    .notEmpty().withMessage('Quiz description is required')
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),

  ...questionValidation,
];

router.post(
  '/',
  protect,
  authorize('admin'),
  createQuizValidation,
  validate,
  createQuiz
);

router.get('/', protect, getAllQuizzes);

router.get('/:id', protect, getQuizById);

router.put('/:id', protect, authorize('admin'), updateQuiz);

router.delete('/:id', protect, authorize('admin'), deleteQuiz);

module.exports = router;