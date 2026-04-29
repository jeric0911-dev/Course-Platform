import { Document, model, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export interface MenuItem extends Document {
  id: string;
  title: string;
  description: string;
  price?: number;
  category: string;
  tags: string[];
  image?: string;
  isAvailable: boolean;
  allergens?: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
  preparationTime?: number; // in minutes
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuCategory extends Document {
  id: string;
  name: string;
  description?: string;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Menu extends Document {
  id: string;
  name: string;
  description?: string;
  categories: MenuCategory[];
  items: MenuItem[];
  isActive: boolean;
  version: string;
  createdAt: Date;
  updatedAt: Date;
}

const MenuItemSchema = new Schema<MenuItem>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number },
    category: { type: String, required: true },
    tags: [{ type: String }],
    image: { type: String },
    isAvailable: { type: Boolean, default: true },
    allergens: [{ type: String }],
    nutritionalInfo: {
      calories: { type: Number },
      protein: { type: Number },
      carbs: { type: Number },
      fat: { type: Number },
    },
    preparationTime: { type: Number },
  },
  {
    timestamps: true,
  }
);

const MenuCategorySchema = new Schema<MenuCategory>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    order: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

const MenuSchema = new Schema<Menu>(
  {
    id: {
      type: String,
      default: uuidv4,
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    categories: [MenuCategorySchema],
    items: [MenuItemSchema],
    isActive: { type: Boolean, default: true },
    version: { type: String, default: '1.0.0' },
  },
  {
    timestamps: true,
  }
);

export const MenuItemModel = model<MenuItem>('MenuItem', MenuItemSchema);
export const MenuCategoryModel = model<MenuCategory>('MenuCategory', MenuCategorySchema);
export const MenuModel = model<Menu>('Menu', MenuSchema);
