import { Request, Response } from 'express';
import { RequestError } from '../utils/globalErrorHandler';
import { sendResponse } from '../utils/response.utils';
import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  getQuizzesByLesson,
  updateQuiz,
  deleteQuiz,
  addQuestionToQuiz,
  updateQuestionInQuiz,
  removeQuestionFromQuiz,
  reorderQuestions,
} from '../services/quiz.services';

// Quiz Controllers
export const createQuizController = async (req: Request, res: Response) => {
  try {
    const quizData = req.body;
    const quiz = await createQuiz(quizData);
    return sendResponse(res, 201, 'Quiz created successfully', quiz);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getAllQuizzesController = async (req: Request, res: Response) => {
  try {
    const { lessonId, isPublished } = req.query;
    const filter: any = {};

    if (lessonId) filter.lessonId = lessonId;
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';

    const quizzes = await getAllQuizzes(filter);
    return sendResponse(res, 200, 'Quizzes retrieved successfully', quizzes);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizzesByLessonController = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;
    console.log('🔍 getQuizzesByLessonController - Looking for quizzes for lesson:', lessonId);
    
    const quizzes = await getQuizzesByLesson(lessonId);
    console.log('🔍 getQuizzesByLessonController - Quizzes found:', quizzes.length);
    
    return sendResponse(res, 200, 'Lesson quizzes retrieved successfully', quizzes);
  } catch (error) {
    console.error('🔍 getQuizzesByLessonController - Error:', error);
    throw new RequestError(`${error}`, 500);
  }
};

export const getQuizByIdController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log('🔍 getQuizByIdController - Looking for quiz with ID:', id);
    
    const quiz = await getQuizById(id);
    console.log('🔍 getQuizByIdController - Quiz found:', !!quiz);

    if (!quiz) {
      console.log('🔍 getQuizByIdController - Quiz not found, returning 404');
      return sendResponse(res, 404, 'Quiz not found', null);
    }

    console.log('🔍 getQuizByIdController - Returning quiz:', quiz.title);
    return sendResponse(res, 200, 'Quiz retrieved successfully', quiz);
  } catch (error) {
    console.error('🔍 getQuizByIdController - Error:', error);
    throw new RequestError(`${error}`, 500);
  }
};

export const updateQuizController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const quiz = await updateQuiz(id, updateData);

    if (!quiz) {
      throw new RequestError('Quiz not found', 404);
    }

    return sendResponse(res, 200, 'Quiz updated successfully', quiz);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const deleteQuizController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteQuiz(id);

    if (!deleted) {
      throw new RequestError('Quiz not found', 404);
    }

    return sendResponse(res, 200, 'Quiz deleted successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const addQuestionToQuizController = async (req: Request, res: Response) => {
  try {
    const { quizId } = req.params;
    const questionData = req.body;

    const quiz = await addQuestionToQuiz(quizId, questionData);

    if (!quiz) {
      throw new RequestError('Quiz not found', 404);
    }

    return sendResponse(res, 200, 'Question added to quiz successfully', quiz);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const updateQuestionInQuizController = async (req: Request, res: Response) => {
  try {
    const { quizId, questionId } = req.params;
    const questionData = req.body;

    const quiz = await updateQuestionInQuiz(quizId, questionId, questionData);

    if (!quiz) {
      throw new RequestError('Quiz or question not found', 404);
    }

    return sendResponse(res, 200, 'Question updated successfully', quiz);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const removeQuestionFromQuizController = async (req: Request, res: Response) => {
  try {
    const { quizId, questionId } = req.params;

    const quiz = await removeQuestionFromQuiz(quizId, questionId);

    if (!quiz) {
      throw new RequestError('Quiz or question not found', 404);
    }

    return sendResponse(res, 200, 'Question removed from quiz successfully', quiz);
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};

export const reorderQuestionsController = async (req: Request, res: Response) => {
  try {
    const { quizId } = req.params;
    const { questionOrders } = req.body;

    await reorderQuestions(quizId, questionOrders);
    return sendResponse(res, 200, 'Questions reordered successfully');
  } catch (error) {
    throw new RequestError(`${error}`, 500);
  }
};
