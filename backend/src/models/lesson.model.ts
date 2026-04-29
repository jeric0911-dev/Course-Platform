import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface MediaFile {
  id: string;
  title: string;
  url: string;
  type: 'VIDEO' | 'AUDIO' | 'IMAGE' | 'PDF' | 'DOCUMENT';
  size: number; // file size in bytes
  duration?: number; // for video/audio files in seconds
  thumbnail?: string; // for video files
  order: number; // display order
}

export interface Lesson extends Document {
  id: string;
  courseId: string;
  title: string;
  description: string;
  content: string; // HTML content or markdown
  thumbnail?: string; // Lesson cover image/thumbnail
  mediaFiles: MediaFile[]; // Multiple media files support
  duration: number; // in minutes (calculated from media files)
  order: number; // lesson order within the course
  isPublished: boolean;
  isActive: boolean;
  resources: {
    title: string;
    url: string;
    type: 'PDF' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LINK';
  }[];
  objectives: string[];
  createdAt: Date;
  updatedAt: Date;
}

const MediaFileSchema = new Schema<MediaFile>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['VIDEO', 'AUDIO', 'IMAGE', 'PDF', 'DOCUMENT'],
      required: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    duration: {
      type: Number,
      min: 0,
    },
    thumbnail: {
      type: String,
    },
    order: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const LessonSchema = new Schema<Lesson>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    courseId: {
      type: String,
      required: true,
      ref: 'Course',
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
    content: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
    },
    mediaFiles: [MediaFileSchema],
    duration: {
      type: Number,
      required: true,
      min: 0,
    },
    order: {
      type: Number,
      required: true,
      min: 1,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resources: [{
      title: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        enum: ['PDF', 'VIDEO', 'AUDIO', 'DOCUMENT', 'LINK'],
        required: true,
      },
    }],
    objectives: [{
      type: String,
      trim: true,
    }],
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
LessonSchema.index({ courseId: 1, order: 1 });
LessonSchema.index({ title: 'text', description: 'text' });
LessonSchema.index({ isPublished: 1, isActive: 1 });

export const LessonModel = model<Lesson>('Lesson', LessonSchema);
