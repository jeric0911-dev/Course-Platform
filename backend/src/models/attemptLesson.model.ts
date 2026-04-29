import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface AttemptLesson extends Document {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progress: number; // percentage (0-100)
  timeSpent: number; // in minutes
  lastPosition?: number; // for video/audio content, in seconds
  completedAt?: Date;
  notes?: string;
  bookmarked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AttemptLessonSchema = new Schema<AttemptLesson>(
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
    status: {
      type: String,
      enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'],
      default: 'NOT_STARTED',
      required: true,
    },
    progress: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },
    timeSpent: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    lastPosition: {
      type: Number,
      min: 0,
    },
    completedAt: {
      type: Date,
    },
    notes: {
      type: String,
    },
    bookmarked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
AttemptLessonSchema.index({ userId: 1, lessonId: 1 }, { unique: true });
AttemptLessonSchema.index({ userId: 1, courseId: 1 });
AttemptLessonSchema.index({ status: 1 });
AttemptLessonSchema.index({ completedAt: 1 });

export const AttemptLessonModel = model<AttemptLesson>('AttemptLesson', AttemptLessonSchema);
