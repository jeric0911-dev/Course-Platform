import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface StepInstruction extends Document {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  image?: string;
  videoUrl?: string;
  estimatedTime?: number; // in minutes
  isOptional: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FAQ extends Document {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Promotion extends Document {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'bogo' | 'free_item' | 'special_offer';
  value: number; // percentage or fixed amount
  isPercentage: boolean;
  startDate: Date;
  endDate: Date;
  conditions?: string[];
  targetAudience?: string[];
  isActive: boolean;
  image?: string;
  steps: StepInstruction[];
  createdAt: Date;
  updatedAt: Date;
}

const StepInstructionSchema = new Schema<StepInstruction>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String },
    videoUrl: { type: String },
    estimatedTime: { type: Number },
    isOptional: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const FAQSchema = new Schema<FAQ>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, required: true },
    tags: [{ type: String }],
    isActive: { type: Boolean, default: true },
    order: { type: Number, required: true },
  },
  {
    timestamps: true,
  }
);

const PromotionSchema = new Schema<Promotion>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ['discount', 'bogo', 'free_item', 'special_offer'],
      required: true,
    },
    value: { type: Number, required: true },
    isPercentage: { type: Boolean, default: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    conditions: [{ type: String }],
    targetAudience: [{ type: String }],
    isActive: { type: Boolean, default: true },
    image: { type: String },
    steps: [StepInstructionSchema],
  },
  {
    timestamps: true,
  }
);

export const StepInstructionModel = model<StepInstruction>('StepInstruction', StepInstructionSchema);
export const FAQModel = model<FAQ>('FAQ', FAQSchema);
export const PromotionModel = model<Promotion>('Promotion', PromotionSchema);
