import { Router } from 'express';
import {
  createMenuController,
  getAllMenusController,
  getMenuByIdController,
  updateMenuController,
  deleteMenuController,
  createMenuItemController,
  getAllMenuItemsController,
  getMenuItemByIdController,
  updateMenuItemController,
  deleteMenuItemController,
  searchMenuItemsController,
  createMenuCategoryController,
  getAllMenuCategoriesController,
  getMenuCategoryByIdController,
  updateMenuCategoryController,
  deleteMenuCategoryController,
} from '../controllers/menu.controller';
import authMiddleware from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import { errorWrap } from '../utils/error.utils';

const router = Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Menu routes
router.post('/menus', errorWrap(verifyAdmin, 'Admin access required'), createMenuController);
router.get('/menus', getAllMenusController);
router.get('/menus/:id', getMenuByIdController);
router.put('/menus/:id', errorWrap(verifyAdmin, 'Admin access required'), updateMenuController);
router.delete('/menus/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteMenuController);

// Menu item routes
router.post('/menu-items', errorWrap(verifyAdmin, 'Admin access required'), createMenuItemController);
router.get('/menu-items', getAllMenuItemsController);
router.get('/menu-items/search', searchMenuItemsController);
router.get('/menu-items/:id', getMenuItemByIdController);
router.put('/menu-items/:id', errorWrap(verifyAdmin, 'Admin access required'), updateMenuItemController);
router.delete('/menu-items/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteMenuItemController);

// Menu category routes
router.post('/menu-categories', errorWrap(verifyAdmin, 'Admin access required'), createMenuCategoryController);
router.get('/menu-categories', getAllMenuCategoriesController);
router.get('/menu-categories/:id', getMenuCategoryByIdController);
router.put('/menu-categories/:id', errorWrap(verifyAdmin, 'Admin access required'), updateMenuCategoryController);
router.delete('/menu-categories/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteMenuCategoryController);

export default router;
