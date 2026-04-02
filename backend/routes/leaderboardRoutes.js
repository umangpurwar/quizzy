// leaderboard routes setup

const express = require('express');

const {
  getLeaderboard,
  getQuizLeaderboard,
} = require('../controllers/leaderboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getLeaderboard);

router.get('/quiz/:quizId', protect, getQuizLeaderboard);

module.exports = router;