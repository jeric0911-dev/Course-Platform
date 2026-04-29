import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface QuizAnswer {
  questionId: string;
  answer: string | string[]; // user's answer(s)
  isCorrect: boolean;
  points: number; // points earned for this question
}

export interface AttemptQuiz extends Document {
  id: string;
  userId: string;
  quizId: string;
  lessonId: string;
  courseId: string;
  attemptNumber: number;
  answers: QuizAnswer[];
  score: number; // total points earned
  percentage: number; // percentage score
  passed: boolean;
  timeSpent: number; // in minutes
  startedAt: Date;
  submittedAt?: Date;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED';
  feedback?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAnswerSchema = new Schema<QuizAnswer>({
  questionId: {
    type: String,
    required: true,
  },
  answer: {
    type: Schema.Types.Mixed,
    required: true,
  },
  isCorrect: {
    type: Boolean,
    required: true,
  },
  points: {
    type: Number,
    required: true,
    min: 0,
  },
}, { _id: false });

const AttemptQuizSchema = new Schema<AttemptQuiz>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    userId: {
      type: String,
      required: true,
      ref: 'User',
    },
    quizId: {
      type: String,
      required: true,
      ref: 'Quiz',
    },
    lessonId: {
      type: String,
      required: true,
      ref: 'Lesson',
    },
    courseId: {
      type: String,
      required: true,
      ref: 'Course',
    },
    attemptNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    answers: [QuizAnswerSchema],
    score: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },
    passed: {
      type: Boolean,
      required: true,
      default: false,
    },
    timeSpent: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'SUBMITTED', 'GRADED'],
      default: 'IN_PROGRESS',
      required: true,
    },
    feedback: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
AttemptQuizSchema.index({ userId: 1, quizId: 1, attemptNumber: 1 }, { unique: true });
AttemptQuizSchema.index({ userId: 1, courseId: 1 });
AttemptQuizSchema.index({ userId: 1, lessonId: 1 });
AttemptQuizSchema.index({ status: 1 });
AttemptQuizSchema.index({ submittedAt: 1 });
AttemptQuizSchema.index({ percentage: 1 });

export const AttemptQuizModel = model<AttemptQuiz>('AttemptQuiz', AttemptQuizSchema);
