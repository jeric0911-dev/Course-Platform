import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface CardTemplate extends Document {
  id: string;
  name: string;
  description: string;
  type: 'promotion' | 'menu_item' | 'announcement' | 'custom';
  template: {
    layout: 'horizontal' | 'vertical' | 'square';
    elements: {
      title: { enabled: boolean; position: { x: number; y: number }; style: any };
      description: { enabled: boolean; position: { x: number; y: number }; style: any };
      image: { enabled: boolean; position: { x: number; y: number }; style: any };
      price: { enabled: boolean; position: { x: number; y: number }; style: any };
      button: { enabled: boolean; position: { x: number; y: number }; style: any };
    };
    dimensions: { width: number; height: number };
    backgroundColor: string;
    textColor: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AIGeneratedContent extends Document {
  id: string;
  prompt: string;
  generatedContent: string;
  type: 'description' | 'title' | 'marketing_copy' | 'social_media' | 'email';
  language: string;
  tone: 'professional' | 'casual' | 'friendly' | 'formal' | 'playful';
  targetAudience: string;
  wordCount: number;
  isApproved: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ContentTemplate extends Document {
  id: string;
  name: string;
  description: string;
  category: 'menu' | 'promotion' | 'announcement' | 'social_media' | 'email';
  template: {
    title: string;
    content: string;
    variables: string[]; // e.g., ['{item_name}', '{price}', '{description}']
    format: 'html' | 'markdown' | 'plain_text';
  };
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CardTemplateSchema = new Schema<CardTemplate>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ['promotion', 'menu_item', 'announcement', 'custom'],
      required: true,
    },
    template: {
      layout: {
        type: String,
        enum: ['horizontal', 'vertical', 'square'],
        required: true,
      },
      elements: {
        title: {
          enabled: { type: Boolean, default: true },
          position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
          },
          style: { type: Schema.Types.Mixed },
        },
        description: {
          enabled: { type: Boolean, default: true },
          position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
          },
          style: { type: Schema.Types.Mixed },
        },
        image: {
          enabled: { type: Boolean, default: true },
          position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
          },
          style: { type: Schema.Types.Mixed },
        },
        price: {
          enabled: { type: Boolean, default: false },
          position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
          },
          style: { type: Schema.Types.Mixed },
        },
        button: {
          enabled: { type: Boolean, default: false },
          position: {
            x: { type: Number, default: 0 },
            y: { type: Number, default: 0 },
          },
          style: { type: Schema.Types.Mixed },
        },
      },
      dimensions: {
        width: { type: Number, default: 400 },
        height: { type: Number, default: 300 },
      },
      backgroundColor: { type: String, default: '#ffffff' },
      textColor: { type: String, default: '#000000' },
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const AIGeneratedContentSchema = new Schema<AIGeneratedContent>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    prompt: { type: String, required: true },
    generatedContent: { type: String, required: true },
    type: {
      type: String,
      enum: ['description', 'title', 'marketing_copy', 'social_media', 'email'],
      required: true,
    },
    language: { type: String, default: 'en' },
    tone: {
      type: String,
      enum: ['professional', 'casual', 'friendly', 'formal', 'playful'],
      default: 'professional',
    },
    targetAudience: { type: String, required: true },
    wordCount: { type: Number, required: true },
    isApproved: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

const ContentTemplateSchema = new Schema<ContentTemplate>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['menu', 'promotion', 'announcement', 'social_media', 'email'],
      required: true,
    },
    template: {
      title: { type: String, required: true },
      content: { type: String, required: true },
      variables: [{ type: String }],
      format: {
        type: String,
        enum: ['html', 'markdown', 'plain_text'],
        default: 'plain_text',
      },
    },
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

export const CardTemplateModel = model<CardTemplate>('CardTemplate', CardTemplateSchema);
export const AIGeneratedContentModel = model<AIGeneratedContent>('AIGeneratedContent', AIGeneratedContentSchema);
export const ContentTemplateModel = model<ContentTemplate>('ContentTemplate', ContentTemplateSchema);
