// attempt routes setup

const express = require('express');
const { body } = require('express-validator');

const {
  submitAttempt,
  getMyAttempts,
  getAttemptsByQuiz,
} = require('../controllers/attemptController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const submitAttemptValidation = [
  body('quizId')
    .notEmpty().withMessage('quizId is required')
    .isMongoId().withMessage('quizId must be a valid MongoDB ObjectId'),

  body('answers')
    .isArray({ min: 1 }).withMessage('Answers must be a non-empty array'),

  body('answers.*')
    .isInt({ min: 0, max: 3 }).withMessage('Each answer must be an integer between 0 and 3'),
];

router.post(
  '/',
  protect,
  submitAttemptValidation,
  validate,
  submitAttempt
);

router.get('/my', protect, getMyAttempts);

router.get('/quiz/:quizId', protect, authorize('admin'), getAttemptsByQuiz);

module.exports = router;