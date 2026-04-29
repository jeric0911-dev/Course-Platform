import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import {
  createMenu,
  getAllMenus,
  getMenuById,
  updateMenu,
  deleteMenu,
  createMenuItem,
  getAllMenuItems,
  searchMenuItems,
  getMenuItemById,
  updateMenuItem,
  deleteMenuItem,
  createMenuCategory,
  getAllMenuCategories,
  getMenuCategoryById,
  updateMenuCategory,
  deleteMenuCategory,
} from '../services/menu.services';

// Menu Controllers
export const createMenuController = async (req: Request, res: Response) => {
  try {
    const menu = await createMenu(req.body);
    return sendResponse(res, 201, 'Menu created successfully', menu);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllMenusController = async (req: Request, res: Response) => {
  try {
    const { isActive, search } = req.query;
    const filter: any = {};

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const menus = await getAllMenus(filter);
    return sendResponse(res, 200, 'Menus retrieved successfully', menus);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getMenuByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const menu = await getMenuById(id);
    return sendResponse(res, 200, 'Menu retrieved successfully', menu);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateMenuController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const menu = await updateMenu(id, req.body);
    return sendResponse(res, 200, 'Menu updated successfully', menu);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteMenuController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteMenu(id);
    return sendResponse(res, 200, 'Menu deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Menu Item Controllers
export const createMenuItemController = async (req: Request, res: Response) => {
  try {
    const menuItem = await createMenuItem(req.body);
    return sendResponse(res, 201, 'Menu item created successfully', menuItem);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllMenuItemsController = async (req: Request, res: Response) => {
  try {
    const { menuId, categoryId, isActive, search } = req.query;
    const filter: any = {};

    if (menuId) filter.menuId = menuId;
    if (categoryId) filter.categoryId = categoryId;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const menuItems = await getAllMenuItems(filter);
    return sendResponse(res, 200, 'Menu items retrieved successfully', menuItems);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const searchMenuItemsController = async (req: Request, res: Response) => {
  try {
    const { q, category, tags } = req.query;
    const results = await searchMenuItems(
      q as string,
      category as string,
      tags ? (tags as string).split(',') : undefined
    );
    return sendResponse(res, 200, 'Search completed successfully', results);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getMenuItemByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const menuItem = await getMenuItemById(id);
    return sendResponse(res, 200, 'Menu item retrieved successfully', menuItem);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateMenuItemController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const menuItem = await updateMenuItem(id, req.body);
    return sendResponse(res, 200, 'Menu item updated successfully', menuItem);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteMenuItemController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteMenuItem(id);
    return sendResponse(res, 200, 'Menu item deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Menu Category Controllers
export const createMenuCategoryController = async (req: Request, res: Response) => {
  try {
    const category = await createMenuCategory(req.body);
    return sendResponse(res, 201, 'Menu category created successfully', category);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllMenuCategoriesController = async (req: Request, res: Response) => {
  try {
    const { menuId, isActive, search } = req.query;
    const filter: any = {};

    if (menuId) filter.menuId = menuId;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const categories = await getAllMenuCategories(filter);
    return sendResponse(res, 200, 'Menu categories retrieved successfully', categories);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getMenuCategoryByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await getMenuCategoryById(id);
    return sendResponse(res, 200, 'Menu category retrieved successfully', category);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateMenuCategoryController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const category = await updateMenuCategory(id, req.body);
    return sendResponse(res, 200, 'Menu category updated successfully', category);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteMenuCategoryController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteMenuCategory(id);
    return sendResponse(res, 200, 'Menu category deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};