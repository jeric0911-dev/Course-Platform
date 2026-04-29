import { Document } from 'mongoose';
import {
  ClientSession,
  FilterQuery,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';
import { RequestError } from '../utils/globalErrorHandler';
import { Menu, MenuModel, MenuItem, MenuItemModel, MenuCategory, MenuCategoryModel } from '../models/menu.model';

// Menu Services
export const createMenu = async (
  menuData: Partial<Menu>,
  session?: ClientSession
): Promise<Menu> => {
  const { name, description, categories, items } = menuData;

  if (!name) throw new RequestError('Menu name is required', 400);

  const newMenu = new MenuModel({
    name,
    description,
    categories: categories || [],
    items: items || [],
    isActive: true,
    version: '1.0.0',
  });

  await newMenu.save({ session });
  return newMenu;
};

export const getAllMenus = async (
  filter?: FilterQuery<Menu>,
  projection?: ProjectionType<Menu>,
  options?: QueryOptions<Menu>
): Promise<Menu[]> => {
  return await MenuModel.find(filter || {}, projection, options);
};

export const getMenuById = async (
  id: string,
  projection?: ProjectionType<Menu>,
  options?: QueryOptions<Menu>
): Promise<Menu | null> => {
  return await MenuModel.findOne({ id }, projection, options);
};

export const updateMenu = async (
  id: string,
  update: UpdateQuery<Menu>,
  options?: QueryOptions<Menu>
): Promise<Menu | null> => {
  return await MenuModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteMenu = async (id: string): Promise<boolean> => {
  const result = await MenuModel.findOneAndDelete({ id });
  return !!result;
};

// Menu Item Services
export const createMenuItem = async (
  itemData: Partial<MenuItem>,
  session?: ClientSession
): Promise<MenuItem> => {
  const { title, description, category, price } = itemData;

  if (!title) throw new RequestError('Menu item title is required', 400);
  if (!description) throw new RequestError('Menu item description is required', 400);
  if (!category) throw new RequestError('Menu item category is required', 400);

  const newItem = new MenuItemModel({
    title,
    description,
    category,
    price,
    tags: itemData.tags || [],
    isAvailable: itemData.isAvailable !== undefined ? itemData.isAvailable : true,
    allergens: itemData.allergens || [],
    nutritionalInfo: itemData.nutritionalInfo,
    preparationTime: itemData.preparationTime,
  });

  await newItem.save({ session });
  return newItem;
};

export const getAllMenuItems = async (
  filter?: FilterQuery<MenuItem>,
  projection?: ProjectionType<MenuItem>,
  options?: QueryOptions<MenuItem>
): Promise<MenuItem[]> => {
  return await MenuItemModel.find(filter || {}, projection, options);
};

export const getMenuItemById = async (
  id: string,
  projection?: ProjectionType<MenuItem>,
  options?: QueryOptions<MenuItem>
): Promise<MenuItem | null> => {
  return await MenuItemModel.findOne({ id }, projection, options);
};

export const updateMenuItem = async (
  id: string,
  update: UpdateQuery<MenuItem>,
  options?: QueryOptions<MenuItem>
): Promise<MenuItem | null> => {
  return await MenuItemModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteMenuItem = async (id: string): Promise<boolean> => {
  const result = await MenuItemModel.findOneAndDelete({ id });
  return !!result;
};

export const searchMenuItems = async (
  searchTerm: string,
  category?: string,
  tags?: string[],
  priceRange?: { min: number; max: number }
): Promise<MenuItem[]> => {
  const filter: FilterQuery<MenuItem> = {
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } },
    ],
  };

  if (category) {
    filter.category = category;
  }

  if (tags && tags.length > 0) {
    filter.tags = { $in: tags };
  }

  if (priceRange) {
    filter.price = {
      $gte: priceRange.min,
      $lte: priceRange.max,
    };
  }

  return await MenuItemModel.find(filter);
};

// Menu Category Services
export const createMenuCategory = async (
  categoryData: Partial<MenuCategory>,
  session?: ClientSession
): Promise<MenuCategory> => {
  const { name, description, order } = categoryData;

  if (!name) throw new RequestError('Category name is required', 400);
  if (order === undefined) throw new RequestError('Category order is required', 400);

  const newCategory = new MenuCategoryModel({
    name,
    description,
    order,
    isActive: categoryData.isActive !== undefined ? categoryData.isActive : true,
  });

  await newCategory.save({ session });
  return newCategory;
};

export const getAllMenuCategories = async (
  filter?: FilterQuery<MenuCategory>,
  projection?: ProjectionType<MenuCategory>,
  options?: QueryOptions<MenuCategory>
): Promise<MenuCategory[]> => {
  return await MenuCategoryModel.find(filter || {}, projection, options);
};

export const getMenuCategoryById = async (
  id: string,
  projection?: ProjectionType<MenuCategory>,
  options?: QueryOptions<MenuCategory>
): Promise<MenuCategory | null> => {
  return await MenuCategoryModel.findOne({ id }, projection, options);
};

export const updateMenuCategory = async (
  id: string,
  update: UpdateQuery<MenuCategory>,
  options?: QueryOptions<MenuCategory>
): Promise<MenuCategory | null> => {
  return await MenuCategoryModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteMenuCategory = async (id: string): Promise<boolean> => {
  const result = await MenuCategoryModel.findOneAndDelete({ id });
  return !!result;
};
