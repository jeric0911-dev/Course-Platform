import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import {
  createContentTemplate,
  getAllContentTemplates,
  getContentTemplateById,
  updateContentTemplate,
  deleteContentTemplate,
  incrementTemplateUsage,
  createAIGeneratedContent,
  getAllAIGeneratedContent,
  searchAIGeneratedContent,
  getAIGeneratedContentById,
  updateAIGeneratedContent,
  deleteAIGeneratedContent,
  approveAIGeneratedContent,
  createCardTemplate,
  getAllCardTemplates,
  getCardTemplateById,
  updateCardTemplate,
  deleteCardTemplate,
  bulkImportTemplates,
  bulkExportTemplates,
  bulkImportCardTemplates,
  bulkExportCardTemplates,
} from '../services/content.services';

// Content Template Controllers
export const createContentTemplateController = async (req: Request, res: Response) => {
  try {
    const template = await createContentTemplate(req.body);
    return sendResponse(res, 201, 'Content template created successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllContentTemplatesController = async (req: Request, res: Response) => {
  try {
    const templates = await getAllContentTemplates();
    return sendResponse(res, 200, 'Content templates retrieved successfully', templates);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getContentTemplateByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await getContentTemplateById(id);
    return sendResponse(res, 200, 'Content template retrieved successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateContentTemplateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await updateContentTemplate(id, req.body);
    return sendResponse(res, 200, 'Content template updated successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteContentTemplateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteContentTemplate(id);
    return sendResponse(res, 200, 'Content template deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const useContentTemplateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await incrementTemplateUsage(id);
    return sendResponse(res, 200, 'Content template used successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// AI Generated Content Controllers
export const createAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const content = await createAIGeneratedContent(req.body);
    return sendResponse(res, 201, 'AI generated content created successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const content = await getAllAIGeneratedContent();
    return sendResponse(res, 200, 'AI generated content retrieved successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const searchAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    const content = await searchAIGeneratedContent(q as string);
    return sendResponse(res, 200, 'AI generated content search completed successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAIGeneratedContentByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const content = await getAIGeneratedContentById(id);
    return sendResponse(res, 200, 'AI generated content retrieved successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const content = await updateAIGeneratedContent(id, req.body);
    return sendResponse(res, 200, 'AI generated content updated successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteAIGeneratedContent(id);
    return sendResponse(res, 200, 'AI generated content deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const approveAIGeneratedContentController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const content = await approveAIGeneratedContent(id);
    return sendResponse(res, 200, 'AI generated content approved successfully', content);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Card Template Controllers
export const createCardTemplateController = async (req: Request, res: Response) => {
  try {
    const template = await createCardTemplate(req.body);
    return sendResponse(res, 201, 'Card template created successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllCardTemplatesController = async (req: Request, res: Response) => {
  try {
    const templates = await getAllCardTemplates();
    return sendResponse(res, 200, 'Card templates retrieved successfully', templates);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getCardTemplateByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await getCardTemplateById(id);
    return sendResponse(res, 200, 'Card template retrieved successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateCardTemplateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const template = await updateCardTemplate(id, req.body);
    return sendResponse(res, 200, 'Card template updated successfully', template);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteCardTemplateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteCardTemplate(id);
    return sendResponse(res, 200, 'Card template deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Bulk Operations Controllers
export const bulkImportTemplatesController = async (req: Request, res: Response) => {
  try {
    const result = await bulkImportTemplates(req.body);
    return sendResponse(res, 200, 'Templates imported successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const bulkExportTemplatesController = async (req: Request, res: Response) => {
  try {
    const result = await bulkExportTemplates();
    return sendResponse(res, 200, 'Templates exported successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const bulkImportCardTemplatesController = async (req: Request, res: Response) => {
  try {
    const result = await bulkImportCardTemplates(req.body);
    return sendResponse(res, 200, 'Card templates imported successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const bulkExportCardTemplatesController = async (req: Request, res: Response) => {
  try {
    const result = await bulkExportCardTemplates();
    return sendResponse(res, 200, 'Card templates exported successfully', result);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};