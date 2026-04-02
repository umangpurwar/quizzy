// quiz schema model

const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      minlength: [5, 'Question must be at least 5 characters'],
    },
    options: {
      type: [String],
      required: [true, 'Options are required'],
      validate: {
        validator: function (arr) {
          return arr.length === 4 && arr.every((opt) => opt.trim().length > 0);
        },
        message: 'Each question must have exactly 4 non-empty options',
      },
    },
    correctAnswer: {
      type: Number,
      required: [true, 'Correct answer index is required'],
      min: [0, 'Correct answer index must be 0 or greater'],
      max: [3, 'Correct answer index must be 3 or less (0-based index for 4 options)'],
    },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Quiz description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    questions: {
      type: [questionSchema],
      required: [true, 'Questions are required'],
      validate: {
        validator: function (arr) {
          return arr.length >= 1;
        },
        message: 'A quiz must have at least 1 question',
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator reference is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    timeLimit: {
      type: Number,
      default: null,
      validate: {
        validator: function (value) {
          return value === null || value === undefined || (Number.isInteger(value) && value > 0);
        },
        message: 'timeLimit must be a positive integer number of seconds.',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

quizSchema.virtual('questionCount').get(function () {
  return this.questions.length;
});

quizSchema.index({ createdBy: 1, createdAt: -1 });

quizSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Quiz', quizSchema);