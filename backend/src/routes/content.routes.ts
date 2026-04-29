import { Router } from 'express';
import {
  createContentTemplateController,
  getAllContentTemplatesController,
  getContentTemplateByIdController,
  updateContentTemplateController,
  deleteContentTemplateController,
  useContentTemplateController,
  createAIGeneratedContentController,
  getAllAIGeneratedContentController,
  getAIGeneratedContentByIdController,
  updateAIGeneratedContentController,
  deleteAIGeneratedContentController,
  approveAIGeneratedContentController,
  searchAIGeneratedContentController,
  createCardTemplateController,
  getAllCardTemplatesController,
  getCardTemplateByIdController,
  updateCardTemplateController,
  deleteCardTemplateController,
  bulkImportTemplatesController,
  bulkExportTemplatesController,
  bulkImportCardTemplatesController,
  bulkExportCardTemplatesController,
} from '../controllers/content.controller';
import authMiddleware from '../middleware/auth.middleware';
import { verifyAdmin } from '../middleware/role.middleware';
import { errorWrap } from '../utils/error.utils';

const router = Router();

// Apply authentication middleware to all routes
router.use(authMiddleware);

// Content Template routes
router.post('/content-templates', errorWrap(verifyAdmin, 'Admin access required'), createContentTemplateController);
router.get('/content-templates', getAllContentTemplatesController);
router.get('/content-templates/:id', getContentTemplateByIdController);
router.put('/content-templates/:id', errorWrap(verifyAdmin, 'Admin access required'), updateContentTemplateController);
router.delete('/content-templates/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteContentTemplateController);
router.post('/content-templates/:id/use', useContentTemplateController);

// AI Generated Content routes
router.post('/ai-generated-content', errorWrap(verifyAdmin, 'Admin access required'), createAIGeneratedContentController);
router.get('/ai-generated-content', getAllAIGeneratedContentController);
router.get('/ai-generated-content/search', searchAIGeneratedContentController);
router.get('/ai-generated-content/:id', getAIGeneratedContentByIdController);
router.put('/ai-generated-content/:id', errorWrap(verifyAdmin, 'Admin access required'), updateAIGeneratedContentController);
router.delete('/ai-generated-content/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteAIGeneratedContentController);
router.post('/ai-generated-content/:id/approve', errorWrap(verifyAdmin, 'Admin access required'), approveAIGeneratedContentController);

// Card Template routes
router.post('/card-templates', errorWrap(verifyAdmin, 'Admin access required'), createCardTemplateController);
router.get('/card-templates', getAllCardTemplatesController);
router.get('/card-templates/:id', getCardTemplateByIdController);
router.put('/card-templates/:id', errorWrap(verifyAdmin, 'Admin access required'), updateCardTemplateController);
router.delete('/card-templates/:id', errorWrap(verifyAdmin, 'Admin access required'), deleteCardTemplateController);

// Bulk Operations routes
router.post('/content-templates/bulk-import', errorWrap(verifyAdmin, 'Admin access required'), bulkImportTemplatesController);
router.get('/content-templates/bulk-export', errorWrap(verifyAdmin, 'Admin access required'), bulkExportTemplatesController);
router.post('/card-templates/bulk-import', errorWrap(verifyAdmin, 'Admin access required'), bulkImportCardTemplatesController);
router.get('/card-templates/bulk-export', errorWrap(verifyAdmin, 'Admin access required'), bulkExportCardTemplatesController);

export default router;
