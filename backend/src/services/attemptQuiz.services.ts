import { AttemptQuiz, AttemptQuizModel, QuizAnswer } from '../models/attemptQuiz.model';
import { Quiz, QuizModel } from '../models/quiz.model';
import { ClientSession } from 'mongoose';

export const createAttemptQuiz = async (
  attemptData: Partial<AttemptQuiz>,
  session?: ClientSession
): Promise<AttemptQuiz> => {
  const attempt = new AttemptQuizModel(attemptData);
  await attempt.save({ session });
  return attempt;
};

export const startQuizAttempt = async (
  userId: string,
  quizId: string,
  lessonId: string,
  courseId: string,
  session?: ClientSession
): Promise<AttemptQuiz> => {
  // Get the quiz to check max attempts
  const quiz = await QuizModel.findOne({ id: quizId }, null, { session });
  if (!quiz) {
    throw new Error('Quiz not found');
  }

  // Check if user has exceeded max attempts
  if (quiz.maxAttempts > 0) {
    const existingAttempts = await AttemptQuizModel.countDocuments(
      { userId, quizId },
      { session }
    );
    if (existingAttempts >= quiz.maxAttempts) {
      throw new Error('Maximum attempts exceeded');
    }
  }

  // Get next attempt number
  const lastAttempt = await AttemptQuizModel.findOne(
    { userId, quizId },
    null,
    { session }
  ).sort({ attemptNumber: -1 });

  const attemptNumber = lastAttempt ? lastAttempt.attemptNumber + 1 : 1;

  const attempt = new AttemptQuizModel({
    userId,
    quizId,
    lessonId,
    courseId,
    attemptNumber,
    answers: [],
    score: 0,
    percentage: 0,
    passed: false,
    timeSpent: 0,
    startedAt: new Date(),
    status: 'IN_PROGRESS',
  });

  await attempt.save({ session });
  return attempt;
};

export const submitQuizAttempt = async (
  attemptId: string,
  answers: QuizAnswer[],
  timeSpent: number,
  session?: ClientSession
): Promise<AttemptQuiz | null> => {
  const attempt = await AttemptQuizModel.findOne({ id: attemptId }, null, { session });
  if (!attempt) return null;

  // Get the quiz to calculate score
  const quiz = await QuizModel.findOne({ id: attempt.quizId }, null, { session });
  if (!quiz) return null;

  console.log('🔍 submitQuizAttempt - Quiz found:', quiz.title);
  console.log('🔍 submitQuizAttempt - Quiz questions count:', quiz.questions.length);
  console.log('🔍 submitQuizAttempt - Quiz total points:', quiz.totalPoints);

  // Test grading logic with a simple case
  console.log('🔍 submitQuizAttempt - Testing grading logic:');
  console.log('🔍 submitQuizAttempt - Test: "4" === "4" =', "4" === "4");
  console.log('🔍 submitQuizAttempt - Test: String("4") === String("4") =', String("4") === String("4"));
  console.log('🔍 submitQuizAttempt - Test: 4 === "4" =', false); // This will be false due to type mismatch
  console.log('🔍 submitQuizAttempt - Test: String(4) === String("4") =', String(4) === String("4"));

  // Calculate score
  let totalScore = 0;
  const gradedAnswers = answers.map(answer => {
    const question = quiz.questions.find(q => q.id === answer.questionId);
    console.log('🔍 submitQuizAttempt - Looking for question with ID:', answer.questionId);
    console.log('🔍 submitQuizAttempt - Available question IDs:', quiz.questions.map(q => q.id));
    console.log('🔍 submitQuizAttempt - Question found:', !!question);

    if (!question) {
      console.log('🔍 submitQuizAttempt - Question not found for ID:', answer.questionId);
      return answer;
    }

    let isCorrect = false;
    let points = 0;

    // Check answer based on question type
    switch (question.type) {
      case 'MULTIPLE_CHOICE':
      case 'TRUE_FALSE':
        // Handle both string and array comparisons
        if (Array.isArray(question.correctAnswer)) {
          isCorrect = question.correctAnswer.includes(answer.answer as string);
        } else {
          // Convert both to strings for comparison to handle type mismatches
          isCorrect = String(answer.answer) === String(question.correctAnswer);
        }
        break;
      case 'FILL_IN_BLANK':
        // Handle both string and array comparisons for fill-in-blank
        if (Array.isArray(question.correctAnswer)) {
          const userAnswerLower = (answer.answer as string).toLowerCase().trim();
          isCorrect = question.correctAnswer.some(correct =>
            correct.toLowerCase().trim() === userAnswerLower
          );
        } else {
          isCorrect = (answer.answer as string).toLowerCase().trim() ===
            (question.correctAnswer as string).toLowerCase().trim();
        }
        break;
      case 'ESSAY':
        // For essay questions, mark as correct if answered
        isCorrect = (answer.answer as string).trim().length > 0;
        break;
    }

    if (isCorrect) {
      points = question.points;
      totalScore += points;
    }

    console.log('🔍 Grading - Question:', question.question);
    console.log('🔍 Grading - Question Type:', question.type);
    console.log('🔍 Grading - User Answer:', answer.answer, 'Type:', typeof answer.answer);
    console.log('🔍 Grading - Correct Answer:', question.correctAnswer, 'Type:', typeof question.correctAnswer, 'Is Array:', Array.isArray(question.correctAnswer));
    console.log('🔍 Grading - Is Correct:', isCorrect);
    console.log('🔍 Grading - Points:', points);
    console.log('🔍 Grading - Question Points:', question.points);
    console.log('---');

    return {
      ...answer,
      isCorrect,
      points,
    };
  });

  const percentage = (totalScore / quiz.totalPoints) * 100;
  const passed = percentage >= quiz.passingScore;

  return await AttemptQuizModel.findOneAndUpdate(
    { id: attemptId },
    {
      answers: gradedAnswers,
      score: totalScore,
      percentage,
      passed,
      timeSpent,
      submittedAt: new Date(),
      status: 'SUBMITTED',
    },
    { new: true, session }
  );
};

export const getQuizAttempt = async (
  attemptId: string,
  session?: ClientSession
): Promise<AttemptQuiz | null> => {
  return await AttemptQuizModel.findOne({ id: attemptId }, null, { session });
};

export const getQuizAttemptsByUser = async (
  userId: string,
  quizId?: string,
  courseId?: string,
  session?: ClientSession
): Promise<AttemptQuiz[]> => {
  const filter: any = { userId };
  if (quizId) filter.quizId = quizId;
  if (courseId) filter.courseId = courseId;

  return await AttemptQuizModel.find(filter, null, { session }).sort({ submittedAt: -1 });
};

export const getQuizAttemptsByQuiz = async (
  quizId: string,
  session?: ClientSession
): Promise<AttemptQuiz[]> => {
  return await AttemptQuizModel.find(
    { quizId },
    null,
    { session }
  ).sort({ submittedAt: -1 });
};

export const getBestQuizAttempt = async (
  userId: string,
  quizId: string,
  session?: ClientSession
): Promise<AttemptQuiz | null> => {
  return await AttemptQuizModel.findOne(
    { userId, quizId, status: 'SUBMITTED' },
    null,
    { session }
  ).sort({ percentage: -1 });
};

export const getQuizStatistics = async (
  quizId: string,
  session?: ClientSession
): Promise<{
  totalAttempts: number;
  averageScore: number;
  passRate: number;
  completionRate: number;
}> => {
  const attempts = await AttemptQuizModel.find(
    { quizId, status: 'SUBMITTED' },
    null,
    { session }
  );

  const totalAttempts = attempts.length;
  const averageScore = totalAttempts > 0
    ? attempts.reduce((sum, attempt) => sum + attempt.percentage, 0) / totalAttempts
    : 0;
  const passRate = totalAttempts > 0
    ? (attempts.filter(attempt => attempt.passed).length / totalAttempts) * 100
    : 0;

  // Calculate completion rate (submitted vs started)
  const totalStarted = await AttemptQuizModel.countDocuments({ quizId }, { session });
  const completionRate = totalStarted > 0 ? (totalAttempts / totalStarted) * 100 : 0;

  return {
    totalAttempts,
    averageScore: Math.round(averageScore * 100) / 100,
    passRate: Math.round(passRate * 100) / 100,
    completionRate: Math.round(completionRate * 100) / 100,
  };
};

export const addQuizFeedback = async (
  attemptId: string,
  feedback: string,
  session?: ClientSession
): Promise<AttemptQuiz | null> => {
  return await AttemptQuizModel.findOneAndUpdate(
    { id: attemptId },
    { feedback, status: 'GRADED' },
    { new: true, session }
  );
};

export const getQuizResults = async (
  attemptId: string,
  session?: ClientSession
): Promise<any> => {
  try {
    // Get the quiz attempt
    const attempt = await AttemptQuizModel.findOne({ id: attemptId }, null, { session });
    if (!attempt) {
      return null;
    }

    // Get the quiz details
    const quiz = await QuizModel.findOne({ id: attempt.quizId }, null, { session });
    if (!quiz) {
      return null;
    }

    // Create detailed results for each question
    const detailedResults = quiz.questions.map(question => {
      const userAnswer = attempt.answers.find(answer => answer.questionId === question.id);

      return {
        questionId: question.id,
        question: question.question,
        type: question.type,
        userAnswer: userAnswer?.answer || '',
        correctAnswer: question.correctAnswer,
        isCorrect: userAnswer?.isCorrect || false,
        points: userAnswer?.points || 0,
        maxPoints: question.points,
        explanation: question.explanation
      };
    });

    return {
      attempt,
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        questions: quiz.questions,
        timeLimit: quiz.timeLimit,
        passingScore: quiz.passingScore
      },
      detailedResults
    };
  } catch (error) {
    console.error('Error in getQuizResults service:', error);
    throw error;
  }
};
