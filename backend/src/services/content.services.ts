import { Document } from 'mongoose';
import {
  ClientSession,
  FilterQuery,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';
import { RequestError } from '../utils/globalErrorHandler';
import {
  ContentTemplate,
  ContentTemplateModel,
  AIGeneratedContent,
  AIGeneratedContentModel,
  CardTemplate,
  CardTemplateModel
} from '../models/content.model';

// Content Template Services
export const createContentTemplate = async (
  templateData: Partial<ContentTemplate>,
  session?: ClientSession
): Promise<ContentTemplate> => {
  const { name, description, category, template } = templateData;

  if (!name) throw new RequestError('Template name is required', 400);
  if (!description) throw new RequestError('Template description is required', 400);
  if (!category) throw new RequestError('Template category is required', 400);
  if (!template) throw new RequestError('Template content is required', 400);

  const newTemplate = new ContentTemplateModel({
    name,
    description,
    category,
    template: {
      title: template.title || '',
      content: template.content || '',
      variables: template.variables || [],
      format: template.format || 'plain_text',
    },
    isActive: templateData.isActive !== undefined ? templateData.isActive : true,
    usageCount: 0,
  });

  await newTemplate.save({ session });
  return newTemplate;
};

export const getAllContentTemplates = async (
  filter?: FilterQuery<ContentTemplate>,
  projection?: ProjectionType<ContentTemplate>,
  options?: QueryOptions<ContentTemplate>
): Promise<ContentTemplate[]> => {
  return await ContentTemplateModel.find(filter || {}, projection, options);
};

export const getContentTemplateById = async (
  id: string,
  projection?: ProjectionType<ContentTemplate>,
  options?: QueryOptions<ContentTemplate>
): Promise<ContentTemplate | null> => {
  return await ContentTemplateModel.findOne({ id }, projection, options);
};

export const updateContentTemplate = async (
  id: string,
  update: UpdateQuery<ContentTemplate>,
  options?: QueryOptions<ContentTemplate>
): Promise<ContentTemplate | null> => {
  return await ContentTemplateModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteContentTemplate = async (id: string): Promise<boolean> => {
  const result = await ContentTemplateModel.findOneAndDelete({ id });
  return !!result;
};

export const incrementTemplateUsage = async (id: string): Promise<ContentTemplate | null> => {
  return await ContentTemplateModel.findOneAndUpdate(
    { id },
    { $inc: { usageCount: 1 } },
    { returnDocument: 'after' }
  );
};

// AI Generated Content Services
export const createAIGeneratedContent = async (
  contentData: Partial<AIGeneratedContent>,
  session?: ClientSession
): Promise<AIGeneratedContent> => {
  const { prompt, generatedContent, type, targetAudience } = contentData;

  if (!prompt) throw new RequestError('Prompt is required', 400);
  if (!generatedContent) throw new RequestError('Generated content is required', 400);
  if (!type) throw new RequestError('Content type is required', 400);
  if (!targetAudience) throw new RequestError('Target audience is required', 400);

  const wordCount = generatedContent.split(' ').length;

  const newContent = new AIGeneratedContentModel({
    prompt,
    generatedContent,
    type,
    language: contentData.language || 'en',
    tone: contentData.tone || 'professional',
    targetAudience,
    wordCount,
    isApproved: contentData.isApproved !== undefined ? contentData.isApproved : false,
    tags: contentData.tags || [],
  });

  await newContent.save({ session });
  return newContent;
};

export const getAllAIGeneratedContent = async (
  filter?: FilterQuery<AIGeneratedContent>,
  projection?: ProjectionType<AIGeneratedContent>,
  options?: QueryOptions<AIGeneratedContent>
): Promise<AIGeneratedContent[]> => {
  return await AIGeneratedContentModel.find(filter || {}, projection, options);
};

export const getAIGeneratedContentById = async (
  id: string,
  projection?: ProjectionType<AIGeneratedContent>,
  options?: QueryOptions<AIGeneratedContent>
): Promise<AIGeneratedContent | null> => {
  return await AIGeneratedContentModel.findOne({ id }, projection, options);
};

export const updateAIGeneratedContent = async (
  id: string,
  update: UpdateQuery<AIGeneratedContent>,
  options?: QueryOptions<AIGeneratedContent>
): Promise<AIGeneratedContent | null> => {
  return await AIGeneratedContentModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteAIGeneratedContent = async (id: string): Promise<boolean> => {
  const result = await AIGeneratedContentModel.findOneAndDelete({ id });
  return !!result;
};

export const approveAIGeneratedContent = async (id: string): Promise<AIGeneratedContent | null> => {
  return await AIGeneratedContentModel.findOneAndUpdate(
    { id },
    { isApproved: true },
    { returnDocument: 'after' }
  );
};

export const searchAIGeneratedContent = async (
  searchTerm: string,
  type?: string,
  tone?: string,
  isApproved?: boolean
): Promise<AIGeneratedContent[]> => {
  const filter: FilterQuery<AIGeneratedContent> = {
    $or: [
      { prompt: { $regex: searchTerm, $options: 'i' } },
      { generatedContent: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } },
    ],
  };

  if (type) {
    filter.type = type;
  }

  if (tone) {
    filter.tone = tone;
  }

  if (isApproved !== undefined) {
    filter.isApproved = isApproved;
  }

  return await AIGeneratedContentModel.find(filter);
};

// Card Template Services
export const createCardTemplate = async (
  templateData: Partial<CardTemplate>,
  session?: ClientSession
): Promise<CardTemplate> => {
  const { name, description, type, template } = templateData;

  if (!name) throw new RequestError('Template name is required', 400);
  if (!description) throw new RequestError('Template description is required', 400);
  if (!type) throw new RequestError('Template type is required', 400);
  if (!template) throw new RequestError('Template configuration is required', 400);

  const newTemplate = new CardTemplateModel({
    name,
    description,
    type,
    template: {
      layout: template.layout || 'horizontal',
      elements: template.elements || {
        title: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        description: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        image: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        price: { enabled: false, position: { x: 0, y: 0 }, style: {} },
        button: { enabled: false, position: { x: 0, y: 0 }, style: {} },
      },
      dimensions: template.dimensions || { width: 400, height: 300 },
      backgroundColor: template.backgroundColor || '#ffffff',
      textColor: template.textColor || '#000000',
    },
    isActive: templateData.isActive !== undefined ? templateData.isActive : true,
  });

  await newTemplate.save({ session });
  return newTemplate;
};

export const getAllCardTemplates = async (
  filter?: FilterQuery<CardTemplate>,
  projection?: ProjectionType<CardTemplate>,
  options?: QueryOptions<CardTemplate>
): Promise<CardTemplate[]> => {
  return await CardTemplateModel.find(filter || {}, projection, options);
};

export const getCardTemplateById = async (
  id: string,
  projection?: ProjectionType<CardTemplate>,
  options?: QueryOptions<CardTemplate>
): Promise<CardTemplate | null> => {
  return await CardTemplateModel.findOne({ id }, projection, options);
};

export const updateCardTemplate = async (
  id: string,
  update: UpdateQuery<CardTemplate>,
  options?: QueryOptions<CardTemplate>
): Promise<CardTemplate | null> => {
  return await CardTemplateModel.findOneAndUpdate(
    { id },
    update,
    {
      ...options,
      returnDocument: 'after',
    }
  );
};

export const deleteCardTemplate = async (id: string): Promise<boolean> => {
  const result = await CardTemplateModel.findOneAndDelete({ id });
  return !!result;
};

// Bulk Operations
export const bulkImportTemplates = async (
  templates: Partial<ContentTemplate>[],
  session?: ClientSession
): Promise<ContentTemplate[]> => {
  const createdTemplates: ContentTemplate[] = [];

  for (const templateData of templates) {
    try {
      const template = await createContentTemplate(templateData, session);
      createdTemplates.push(template);
    } catch (error) {
      console.error('Error creating template:', error);
      // Continue with other templates even if one fails
    }
  }

  return createdTemplates;
};

export const bulkExportTemplates = async (
  filter?: FilterQuery<ContentTemplate>
): Promise<ContentTemplate[]> => {
  return await ContentTemplateModel.find(filter || {});
};

export const bulkImportCardTemplates = async (
  templates: Partial<CardTemplate>[],
  session?: ClientSession
): Promise<CardTemplate[]> => {
  const createdTemplates: CardTemplate[] = [];

  for (const templateData of templates) {
    try {
      const template = await createCardTemplate(templateData, session);
      createdTemplates.push(template);
    } catch (error) {
      console.error('Error creating card template:', error);
      // Continue with other templates even if one fails
    }
  }

  return createdTemplates;
};

export const bulkExportCardTemplates = async (
  filter?: FilterQuery<CardTemplate>
): Promise<CardTemplate[]> => {
  return await CardTemplateModel.find(filter || {});
};
