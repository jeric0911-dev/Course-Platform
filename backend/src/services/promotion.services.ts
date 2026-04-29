import { Document } from 'mongoose';
import {
  ClientSession,
  FilterQuery,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';
import { RequestError } from '../utils/globalErrorHandler';
import { Promotion, PromotionModel, FAQ, FAQModel, StepInstruction, StepInstructionModel } from '../models/promotion.model';

// Promotion Services
export const createPromotion = async (
  promotionData: Partial<Promotion>,
  session?: ClientSession
): Promise<Promotion> => {
  const { title, description, type, value, startDate, endDate } = promotionData;

  if (!title) throw new RequestError('Promotion title is required', 400);
  if (!description) throw new RequestError('Promotion description is required', 400);
  if (!type) throw new RequestError('Promotion type is required', 400);
  if (value === undefined) throw new RequestError('Promotion value is required', 400);
  if (!startDate) throw new RequestError('Start date is required', 400);
  if (!endDate) throw new RequestError('End date is required', 400);

  if (new Date(startDate) >= new Date(endDate)) {
    throw new RequestError('End date must be after start date', 400);
  }

  const newPromotion = new PromotionModel({
    title,
    description,
    type,
    value,
    isPercentage: promotionData.isPercentage !== undefined ? promotionData.isPercentage : true,
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    conditions: promotionData.conditions || [],
    targetAudience: promotionData.targetAudience || [],
    isActive: promotionData.isActive !== undefined ? promotionData.isActive : true,
    image: promotionData.image,
    steps: promotionData.steps || [],
  });

  await newPromotion.save({ session });
  return newPromotion;
};

export const getAllPromotions = async (
  filter?: FilterQuery<Promotion>,
  projection?: ProjectionType<Promotion>,
  options?: QueryOptions<Promotion>
): Promise<Promotion[]> => {
  return await PromotionModel.find(filter || {}, projection, options);
};

export const getPromotionById = async (
  id: string,
  projection?: ProjectionType<Promotion>,
  options?: QueryOptions<Promotion>
): Promise<Promotion | null> => {
  return await PromotionModel.findOne({ id }, projection, options);
};

export const updatePromotion = async (
  id: string,
  update: UpdateQuery<Promotion>,
  options?: QueryOptions<Promotion>
): Promise<Promotion | null> => {
  return await PromotionModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deletePromotion = async (id: string): Promise<boolean> => {
  const result = await PromotionModel.findOneAndDelete({ id });
  return !!result;
};

export const getActivePromotions = async (): Promise<Promotion[]> => {
  const now = new Date();
  return await PromotionModel.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });
};

// FAQ Services
export const createFAQ = async (
  faqData: Partial<FAQ>,
  session?: ClientSession
): Promise<FAQ> => {
  const { question, answer, category, order } = faqData;

  if (!question) throw new RequestError('FAQ question is required', 400);
  if (!answer) throw new RequestError('FAQ answer is required', 400);
  if (!category) throw new RequestError('FAQ category is required', 400);
  if (order === undefined) throw new RequestError('FAQ order is required', 400);

  const newFAQ = new FAQModel({
    question,
    answer,
    category,
    tags: faqData.tags || [],
    isActive: faqData.isActive !== undefined ? faqData.isActive : true,
    order,
  });

  await newFAQ.save({ session });
  return newFAQ;
};

export const getAllFAQs = async (
  filter?: FilterQuery<FAQ>,
  projection?: ProjectionType<FAQ>,
  options?: QueryOptions<FAQ>
): Promise<FAQ[]> => {
  return await FAQModel.find(filter || {}, projection, options).sort({ order: 1 });
};

export const getFAQById = async (
  id: string,
  projection?: ProjectionType<FAQ>,
  options?: QueryOptions<FAQ>
): Promise<FAQ | null> => {
  return await FAQModel.findOne({ id }, projection, options);
};

export const updateFAQ = async (
  id: string,
  update: UpdateQuery<FAQ>,
  options?: QueryOptions<FAQ>
): Promise<FAQ | null> => {
  return await FAQModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteFAQ = async (id: string): Promise<boolean> => {
  const result = await FAQModel.findOneAndDelete({ id });
  return !!result;
};

export const searchFAQs = async (
  searchTerm: string,
  category?: string,
  tags?: string[]
): Promise<FAQ[]> => {
  const filter: FilterQuery<FAQ> = {
    isActive: true,
    $or: [
      { question: { $regex: searchTerm, $options: 'i' } },
      { answer: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } },
    ],
  };

  if (category) {
    filter.category = category;
  }

  if (tags && tags.length > 0) {
    filter.tags = { $in: tags };
  }

  return await FAQModel.find(filter).sort({ order: 1 });
};

export const getFAQsByCategory = async (category: string): Promise<FAQ[]> => {
  return await FAQModel.find({ category, isActive: true }).sort({ order: 1 });
};

// Step Instruction Services
export const createStepInstruction = async (
  stepData: Partial<StepInstruction>,
  session?: ClientSession
): Promise<StepInstruction> => {
  const { stepNumber, title, description } = stepData;

  if (stepNumber === undefined) throw new RequestError('Step number is required', 400);
  if (!title) throw new RequestError('Step title is required', 400);
  if (!description) throw new RequestError('Step description is required', 400);

  const newStep = new StepInstructionModel({
    stepNumber,
    title,
    description,
    image: stepData.image,
    videoUrl: stepData.videoUrl,
    estimatedTime: stepData.estimatedTime,
    isOptional: stepData.isOptional !== undefined ? stepData.isOptional : false,
  });

  await newStep.save({ session });
  return newStep;
};

export const getAllStepInstructions = async (
  filter?: FilterQuery<StepInstruction>,
  projection?: ProjectionType<StepInstruction>,
  options?: QueryOptions<StepInstruction>
): Promise<StepInstruction[]> => {
  return await StepInstructionModel.find(filter || {}, projection, options).sort({ stepNumber: 1 });
};

export const getStepInstructionById = async (
  id: string,
  projection?: ProjectionType<StepInstruction>,
  options?: QueryOptions<StepInstruction>
): Promise<StepInstruction | null> => {
  return await StepInstructionModel.findOne({ id }, projection, options);
};

export const updateStepInstruction = async (
  id: string,
  update: UpdateQuery<StepInstruction>,
  options?: QueryOptions<StepInstruction>
): Promise<StepInstruction | null> => {
  return await StepInstructionModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteStepInstruction = async (id: string): Promise<boolean> => {
  const result = await StepInstructionModel.findOneAndDelete({ id });
  return !!result;
};

export const addStepToPromotion = async (
  promotionId: string,
  stepData: Partial<StepInstruction>
): Promise<Promotion | null> => {
  const step = await createStepInstruction(stepData);

  return await PromotionModel.findOneAndUpdate(
    { id: promotionId },
    { $push: { steps: step } },
    { returnDocument: 'after' }
  );
};

export const removeStepFromPromotion = async (
  promotionId: string,
  stepId: string
): Promise<Promotion | null> => {
  return await PromotionModel.findOneAndUpdate(
    { id: promotionId },
    { $pull: { steps: { id: stepId } } },
    { returnDocument: 'after' }
  );
};
