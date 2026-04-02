// leaderboard controller logic

const User = require('../models/User');
const Attempt = require('../models/Attempt');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const getLeaderboard = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);

    const topUsers = await User.find({ totalScore: { $gt: 0 } })
      .select('name email totalScore createdAt')
      .sort({ totalScore: -1 })
      .limit(limit);

    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      id: user._id,
      name: user.name,
      email: user.email,
      totalScore: user.totalScore,
      memberSince: user.createdAt,
    }));

    const currentUserId = req.user._id;
    const currentUserScore = req.user.totalScore;

    const usersAbove = await User.countDocuments({
      totalScore: { $gt: currentUserScore },
    });

    const currentUserRank = usersAbove + 1;

    const isInTop = leaderboard.some((u) => u.id.toString() === currentUserId.toString());

    return successResponse(res, 200, 'Leaderboard fetched successfully', {
      leaderboard,
      currentUser: {
        rank: currentUserRank,
        id: currentUserId,
        name: req.user.name,
        totalScore: currentUserScore,
        isInTopList: isInTop,
      },
      meta: {
        showing: leaderboard.length,
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getQuizLeaderboard = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const topAttempts = await Attempt.aggregate([
      { $match: { quizId: require('mongoose').Types.ObjectId.createFromHexString(quizId) } },
      {
        $group: {
          _id: '$userId',
          bestScore: { $max: '$score' },
          totalQuestions: { $first: '$totalQuestions' },
          attemptedAt: { $max: '$createdAt' },
        },
      },
      { $sort: { bestScore: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$user.name',
          email: '$user.email',
          bestScore: 1,
          totalQuestions: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$bestScore', '$totalQuestions'] }, 100] }, 0],
          },
          attemptedAt: 1,
        },
      },
    ]);

    const leaderboard = topAttempts.map((entry, index) => ({
      rank: index + 1,
      ...entry,
    }));

    return successResponse(res, 200, 'Quiz leaderboard fetched successfully', {
      leaderboard,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaderboard, getQuizLeaderboard };