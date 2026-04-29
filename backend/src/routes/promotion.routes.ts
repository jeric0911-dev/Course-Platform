import { Router } from 'express';
import {
  createPromotionController,
  getAllPromotionsController,
  getPromotionByIdController,
  updatePromotionController,
  deletePromotionController,
  getActivePromotionsController,
  createFAQController,
  getAllFAQsController,
  getFAQByIdController,
  updateFAQController,
  deleteFAQController,
  searchFAQsController,
  getFAQsByCategoryController,
  createStepInstructionController,
  getAllStepInstructionsController,
  getStepInstructionByIdController,
  updateStepInstructionController,
  deleteStepInstructionController,
  addStepToPromotionController,
  removeStepFromPromotionController,
} from '../controllers/promotion.controller';
import authMiddleware from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import { errorWrap } from '../utils/error.utils';

const router = Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Promotion routes
router.post('/promotions', errorWrap(verifyAdmin, 'Admin access required'), createPromotionController);
router.get('/promotions', getAllPromotionsController);
router.get('/promotions/active', getActivePromotionsController);
router.get('/promotions/:id', getPromotionByIdController);
router.put('/promotions/:id', errorWrap(verifyAdmin, 'Admin access required'), updatePromotionController);
router.delete('/promotions/:id', errorWrap(verifyAdmin, 'Admin access required'), deletePromotionController);

// FAQ routes
router.post('/faqs', errorWrap(verifyAdmin, 'Admin access required'), createFAQController);
router.get('/faqs', getAllFAQsController);
router.get('/faqs/search', searchFAQsController);
router.get('/faqs/category/:category', getFAQsByCategoryController);
router.get('/faqs/:id', getFAQByIdController);
router.put('/faqs/:id', errorWrap(verifyAdmin, 'Admin access required'), updateFAQController);
router.delete('/faqs/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteFAQController);

// Step Instruction routes
router.post('/step-instructions', errorWrap(verifyAdmin, 'Admin access required'), createStepInstructionController);
router.get('/step-instructions', getAllStepInstructionsController);
router.get('/step-instructions/:id', getStepInstructionByIdController);
router.put('/step-instructions/:id', errorWrap(verifyAdmin, 'Admin access required'), updateStepInstructionController);
router.delete('/step-instructions/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteStepInstructionController);

// Promotion Step Management
router.post('/promotions/:promotionId/steps', errorWrap(verifyAdmin, 'Admin access required'), addStepToPromotionController);
router.delete('/promotions/:promotionId/steps/:stepId', errorWrap(verifyAdmin, 'Admin access required'), removeStepFromPromotionController);

export default router;
