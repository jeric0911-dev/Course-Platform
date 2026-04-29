import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import {
  createPromotion,
  getAllPromotions,
  getPromotionById,
  updatePromotion,
  deletePromotion,
  getActivePromotions,
  createFAQ,
  getAllFAQs,
  searchFAQs,
  getFAQsByCategory,
  getFAQById,
  updateFAQ,
  deleteFAQ,
  createStepInstruction,
  getAllStepInstructions,
  getStepInstructionById,
  updateStepInstruction,
  deleteStepInstruction,
  addStepToPromotion,
  removeStepFromPromotion,
} from '../services/promotion.services';

// Promotion Controllers
export const createPromotionController = async (req: Request, res: Response) => {
  try {
    const promotion = await createPromotion(req.body);
    return sendResponse(res, 201, 'Promotion created successfully', promotion);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllPromotionsController = async (req: Request, res: Response) => {
  try {
    const promotions = await getAllPromotions();
    return sendResponse(res, 200, 'Promotions retrieved successfully', promotions);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getActivePromotionsController = async (req: Request, res: Response) => {
  try {
    const promotions = await getActivePromotions();
    return sendResponse(res, 200, 'Active promotions retrieved successfully', promotions);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getPromotionByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const promotion = await getPromotionById(id);
    return sendResponse(res, 200, 'Promotion retrieved successfully', promotion);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updatePromotionController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const promotion = await updatePromotion(id, req.body);
    return sendResponse(res, 200, 'Promotion updated successfully', promotion);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deletePromotionController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deletePromotion(id);
    return sendResponse(res, 200, 'Promotion deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// FAQ Controllers
export const createFAQController = async (req: Request, res: Response) => {
  try {
    const faq = await createFAQ(req.body);
    return sendResponse(res, 201, 'FAQ created successfully', faq);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllFAQsController = async (req: Request, res: Response) => {
  try {
    const faqs = await getAllFAQs();
    return sendResponse(res, 200, 'FAQs retrieved successfully', faqs);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const searchFAQsController = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    const faqs = await searchFAQs(q as string);
    return sendResponse(res, 200, 'FAQ search completed successfully', faqs);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getFAQsByCategoryController = async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const faqs = await getFAQsByCategory(category);
    return sendResponse(res, 200, 'FAQs by category retrieved successfully', faqs);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getFAQByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const faq = await getFAQById(id);
    return sendResponse(res, 200, 'FAQ retrieved successfully', faq);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateFAQController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const faq = await updateFAQ(id, req.body);
    return sendResponse(res, 200, 'FAQ updated successfully', faq);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteFAQController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteFAQ(id);
    return sendResponse(res, 200, 'FAQ deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Step Instruction Controllers
export const createStepInstructionController = async (req: Request, res: Response) => {
  try {
    const stepInstruction = await createStepInstruction(req.body);
    return sendResponse(res, 201, 'Step instruction created successfully', stepInstruction);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllStepInstructionsController = async (req: Request, res: Response) => {
  try {
    const stepInstructions = await getAllStepInstructions();
    return sendResponse(res, 200, 'Step instructions retrieved successfully', stepInstructions);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getStepInstructionByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const stepInstruction = await getStepInstructionById(id);
    return sendResponse(res, 200, 'Step instruction retrieved successfully', stepInstruction);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateStepInstructionController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const stepInstruction = await updateStepInstruction(id, req.body);
    return sendResponse(res, 200, 'Step instruction updated successfully', stepInstruction);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteStepInstructionController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteStepInstruction(id);
    return sendResponse(res, 200, 'Step instruction deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

// Promotion Step Management Controllers
export const addStepToPromotionController = async (req: Request, res: Response) => {
  try {
    const { promotionId } = req.params;
    const { stepId } = req.body;
    const promotion = await addStepToPromotion(promotionId, stepId);
    return sendResponse(res, 200, 'Step added to promotion successfully', promotion);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const removeStepFromPromotionController = async (req: Request, res: Response) => {
  try {
    const { promotionId, stepId } = req.params;
    const promotion = await removeStepFromPromotion(promotionId, stepId);
    return sendResponse(res, 200, 'Step removed from promotion successfully', promotion);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};