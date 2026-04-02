const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: [true, 'Quiz reference is required'],
    },
    answers: {
      type: [Number],
      required: [true, 'Answers array is required'],
    },
    score: {
      type: Number,
      required: true,
      min: [0, 'Score cannot be negative'],
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: [1, 'Total questions must be at least 1'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound Index: Efficiently query all attempts by a user or by a quiz
attemptSchema.index({ userId: 1, quizId: 1 });
attemptSchema.index({ userId: 1, createdAt: -1 });

//  Virtual: Percentage score 
attemptSchema.virtual('percentage').get(function () {
  if (this.totalQuestions === 0) return 0;
  return Math.round((this.score / this.totalQuestions) * 100);
});

attemptSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Attempt', attemptSchema);
