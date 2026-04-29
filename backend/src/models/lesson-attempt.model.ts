import mongoose, { Schema, Document } from 'mongoose';

export interface LessonAttempt extends Document {
  userId: string;
  courseId: string;
  lessonId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progress: number; // 0-100
  timeSpent: number; // in minutes
  startedAt: Date;
  completedAt?: Date;
  lastAccessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const lessonAttemptSchema = new Schema<LessonAttempt>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  courseId: {
    type: String,
    required: true,
    index: true
  },
  lessonId: {
    type: String,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'],
    default: 'NOT_STARTED'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  timeSpent: {
    type: Number,
    default: 0,
    min: 0
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
lessonAttemptSchema.index({ userId: 1, courseId: 1 });
lessonAttemptSchema.index({ userId: 1, lessonId: 1 });
lessonAttemptSchema.index({ courseId: 1, lessonId: 1 });

// Ensure one attempt per user per lesson
lessonAttemptSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const LessonAttemptModel = mongoose.model<LessonAttempt>('LessonAttempt', lessonAttemptSchema);
