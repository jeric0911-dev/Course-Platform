import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_BLANK' | 'ESSAY';
  options?: string[]; // for multiple choice and true/false
  correctAnswer: string | string[]; // single answer or array for multiple correct answers
  explanation?: string;
  points: number;
  order: number;
}

export interface Quiz extends Document {
  id: string;
  lessonId: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit: number; // in minutes, 0 means no time limit
  passingScore: number; // percentage required to pass
  maxAttempts: number; // 0 means unlimited attempts
  isPublished: boolean;
  isActive: boolean;
  totalPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

const QuizQuestionSchema = new Schema<QuizQuestion>({
  id: {
    type: String,
    default: uuidv4,
    required: true,
  },
  question: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'FILL_IN_BLANK', 'ESSAY'],
    required: true,
  },
  options: [{
    type: String,
  }],
  correctAnswer: {
    type: Schema.Types.Mixed,
    required: true,
  },
  explanation: {
    type: String,
  },
  points: {
    type: Number,
    required: true,
    min: 0,
  },
  order: {
    type: Number,
    required: true,
    min: 1,
  },
}, { _id: false });

const QuizSchema = new Schema<Quiz>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    lessonId: {
      type: String,
      required: true,
      ref: 'Lesson',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    questions: [QuizQuestionSchema],
    timeLimit: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    passingScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 70,
    },
    maxAttempts: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    totalPoints: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
QuizSchema.index({ lessonId: 1 });
QuizSchema.index({ title: 'text', description: 'text' });
QuizSchema.index({ isPublished: 1, isActive: 1 });

export const QuizModel = model<Quiz>('Quiz', QuizSchema);
