import { Quiz, QuizModel, QuizQuestion } from '../models/quiz.model';
import { ClientSession } from 'mongoose';

export const createQuiz = async (
  quizData: Partial<Quiz>,
  session?: ClientSession
): Promise<Quiz> => {
  // Calculate total points
  const totalPoints = quizData.questions?.reduce((sum, question) => sum + question.points, 0) || 0;
  quizData.totalPoints = totalPoints;

  const quiz = new QuizModel(quizData);
  await quiz.save({ session });
  return quiz;
};

export const getAllQuizzes = async (
  filter: any = {},
  session?: ClientSession
): Promise<Quiz[]> => {
  return await QuizModel.find(filter, null, { session }).sort({ createdAt: -1 });
};

export const getQuizById = async (
  id: string,
  session?: ClientSession
): Promise<Quiz | null> => {
  return await QuizModel.findOne({ id }, null, { session });
};

export const getQuizzesByLesson = async (
  lessonId: string,
  session?: ClientSession
): Promise<Quiz[]> => {
  return await QuizModel.find(
    { lessonId, isPublished: true, isActive: true },
    null,
    { session }
  ).sort({ createdAt: -1 });
};

export const updateQuiz = async (
  id: string,
  updateData: Partial<Quiz>,
  session?: ClientSession
): Promise<Quiz | null> => {
  // Recalculate total points if questions are updated
  if (updateData.questions) {
    updateData.totalPoints = updateData.questions.reduce((sum, question) => sum + question.points, 0);
  }

  return await QuizModel.findOneAndUpdate(
    { id },
    updateData,
    { new: true, session }
  );
};

export const deleteQuiz = async (
  id: string,
  session?: ClientSession
): Promise<boolean> => {
  const result = await QuizModel.findOneAndDelete({ id }, { session });
  return !!result;
};

export const addQuestionToQuiz = async (
  quizId: string,
  question: QuizQuestion,
  session?: ClientSession
): Promise<Quiz | null> => {
  const quiz = await QuizModel.findOne({ id: quizId }, null, { session });
  if (!quiz) return null;

  quiz.questions.push(question);
  quiz.totalPoints += question.points;
  await quiz.save({ session });
  return quiz;
};

export const updateQuestionInQuiz = async (
  quizId: string,
  questionId: string,
  questionData: Partial<QuizQuestion>,
  session?: ClientSession
): Promise<Quiz | null> => {
  const quiz = await QuizModel.findOne({ id: quizId }, null, { session });
  if (!quiz) return null;

  const questionIndex = quiz.questions.findIndex(q => q.id === questionId);
  if (questionIndex === -1) return null;

  const oldPoints = quiz.questions[questionIndex].points;
  quiz.questions[questionIndex] = { ...quiz.questions[questionIndex], ...questionData };
  quiz.totalPoints = quiz.totalPoints - oldPoints + quiz.questions[questionIndex].points;

  await quiz.save({ session });
  return quiz;
};

export const removeQuestionFromQuiz = async (
  quizId: string,
  questionId: string,
  session?: ClientSession
): Promise<Quiz | null> => {
  const quiz = await QuizModel.findOne({ id: quizId }, null, { session });
  if (!quiz) return null;

  const questionIndex = quiz.questions.findIndex(q => q.id === questionId);
  if (questionIndex === -1) return null;

  const removedQuestion = quiz.questions.splice(questionIndex, 1)[0];
  quiz.totalPoints -= removedQuestion.points;

  await quiz.save({ session });
  return quiz;
};

export const reorderQuestions = async (
  quizId: string,
  questionOrders: { questionId: string; order: number }[],
  session?: ClientSession
): Promise<void> => {
  const quiz = await QuizModel.findOne({ id: quizId }, null, { session });
  if (!quiz) return;

  questionOrders.forEach(({ questionId, order }) => {
    const question = quiz.questions.find(q => q.id === questionId);
    if (question) {
      question.order = order;
    }
  });

  await quiz.save({ session });
};
