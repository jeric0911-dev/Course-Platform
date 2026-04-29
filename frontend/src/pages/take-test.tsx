import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import TextField from '@mui/material/TextField';

import { useTranslate } from 'src/locales';
import { courseApi, Course } from 'src/api/course.api';
import { lessonApi, Lesson } from 'src/api/lesson.api';
import { quizApi, Quiz, QuizQuestion } from 'src/api/quiz.api';
import { testAttemptApi, TestAttempt, QuizAnswer, TestResult } from 'src/api/test-attempt.api';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function TakeTestView() {
  const { t } = useTranslate();
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [testAttempt, setTestAttempt] = useState<TestAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [testResults, setTestResults] = useState<TestResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Load test data
  useEffect(() => {
    const loadTestData = async () => {
      if (!courseId || !lessonId) return;

      try {
        setLoading(true);
        setError(null);

        // Load course and lesson
        const [courseData, lessonData] = await Promise.all([
          courseApi.getCourseById(courseId),
          lessonApi.getLessonById(lessonId)
        ]);

        setCourse(courseData);
        setLesson(lessonData);

        // Load quiz for this lesson
        console.log('🔍 Take Test - Loading quizzes for lesson:', lessonId);
        const quizzes = await quizApi.getQuizzesByLesson(lessonId);
        console.log('🔍 Take Test - Quizzes found:', quizzes.length);

        if (quizzes.length === 0) {
          setError('No test available for this lesson');
          return;
        }

        const quizData = quizzes[0]; // Take the first quiz
        setQuiz(quizData);
        console.log('🔍 Take Test - Quiz data:', quizData);
        console.log('🔍 Take Test - Quiz questions:', quizData.questions.map(q => ({
          id: q.id,
          question: q.question,
          type: q.type,
          correctAnswer: q.correctAnswer,
          options: q.options
        })));

        // Check if user has already completed this lesson
        console.log('🔍 Take Test - Checking attempts for quiz:', quizData.id, 'course:', courseId);
        const lessonAttempts = await testAttemptApi.getUserTestAttempts(quizData.id, courseId);
        console.log('🔍 Take Test - Lesson attempts found:', lessonAttempts.length);
        const completedAttempt = lessonAttempts.find(attempt => attempt.status === 'GRADED' && attempt.passed);

        if (completedAttempt) {
          setError('You have already completed this test');
          return;
        }

        // Check if there's an in-progress attempt
        const inProgressAttempt = lessonAttempts.find(attempt => attempt.status === 'IN_PROGRESS');
        if (inProgressAttempt) {
          setTestAttempt(inProgressAttempt);
          setTestStarted(true);
          setTimeRemaining(inProgressAttempt.timeSpent * 60); // Convert minutes to seconds
          // Load existing answers
          const existingAnswers: Record<string, string | string[]> = {};
          inProgressAttempt.answers.forEach(answer => {
            existingAnswers[answer.questionId] = answer.answer;
          });
          setAnswers(existingAnswers);
        } else {
          setTimeRemaining(quizData.timeLimit * 60); // Convert minutes to seconds
        }

        console.log('🔍 Take Test - Quiz loaded:', quizData.title);
        console.log('🔍 Take Test - Questions:', quizData.questions.length);
        console.log('🔍 Take Test - Time limit:', quizData.timeLimit, 'minutes');

      } catch (err: any) {
        console.error('Error loading test data:', err);
        setError(err.message || 'Failed to load test data');
      } finally {
        setLoading(false);
      }
    };

    loadTestData();
  }, [courseId, lessonId]);

  const handleStartTest = async () => {
    if (!quiz) return;

    try {
      console.log('🔍 Take Test - Starting test...');
      const attempt = await testAttemptApi.startTest({
        quizId: quiz.id,
        lessonId: lessonId!,
        courseId: courseId!
      });

      setTestAttempt(attempt);
      setTestStarted(true);
      setTimeRemaining(quiz.timeLimit * 60);
      console.log('🔍 Take Test - Test started successfully:', attempt.id);
    } catch (err) {
      console.error('Failed to start test:', err);
      setError('Failed to start test');
    }
  };

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNextQuestion = () => {
    if (quiz && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleGoToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  const handleSubmitTest = useCallback(async () => {
    if (!testAttempt || !quiz) return;

    try {
      setSubmitting(true);
      console.log('🔍 Take Test - Submitting test...');
      console.log('🔍 Frontend - Current answers state:', answers);
      console.log('🔍 Frontend - Quiz questions:', quiz.questions.map(q => ({ id: q.id, question: q.question })));

      // Convert answers to QuizAnswer format
      const quizAnswers: QuizAnswer[] = quiz.questions.map(question => {
        const userAnswer = answers[question.id] || '';

        console.log('🔍 Frontend - Question:', question.question);
        console.log('🔍 Frontend - User Answer:', userAnswer, 'Type:', typeof userAnswer);
        console.log('🔍 Frontend - Correct Answer:', question.correctAnswer, 'Type:', typeof question.correctAnswer);
        console.log('🔍 Frontend - Question Type:', question.type);

        return {
          questionId: question.id,
          answer: userAnswer,
          isCorrect: false, // Will be calculated by backend
          points: 0 // Will be calculated by backend
        };
      });

      console.log('🔍 Frontend - Sending answers:', quizAnswers);

      const timeSpent = Math.floor((quiz.timeLimit * 60 - timeRemaining) / 60); // Convert to minutes

      const submittedAttempt = await testAttemptApi.submitTest({
        attemptId: testAttempt.id,
        answers: quizAnswers,
        timeSpent
      });

      setTestAttempt(submittedAttempt);

      // Load detailed results
      const results = await testAttemptApi.getTestResults(submittedAttempt.id);
      setTestResults(results);
      setShowResults(true);
      setTestStarted(false); // Set to false after results are loaded

      console.log('🔍 Take Test - Test submitted successfully:', submittedAttempt.id);
      console.log('🔍 Take Test - Score:', submittedAttempt.score, 'Percentage:', submittedAttempt.percentage);
    } catch (err) {
      console.error('Failed to submit test:', err);
      setError('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  }, [testAttempt, quiz, answers, timeRemaining]);

  // Timer effect
  useEffect(() => {
    if (!testStarted || timeRemaining <= 0) return undefined;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testStarted, timeRemaining, handleSubmitTest]);


  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const renderQuestion = (question: QuizQuestion) => {
    const userAnswer = answers[question.id] || '';

    switch (question.type) {
      case 'MULTIPLE_CHOICE':
        return (
          <FormControl component="fieldset">
            <FormLabel component="legend">{question.question}</FormLabel>
            <RadioGroup
              value={userAnswer}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            >
              {question.options?.map((option, index) => {
                const optionLetter = String.fromCharCode(65 + index); // A, B, C, D...
                return (
                  <FormControlLabel
                    key={index}
                    value={optionLetter}
                    control={<Radio />}
                    label={option}
                  />
                );
              })}
            </RadioGroup>
          </FormControl>
        );

      case 'TRUE_FALSE':
        return (
          <FormControl component="fieldset">
            <FormLabel component="legend">{question.question}</FormLabel>
            <RadioGroup
              value={userAnswer}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            >
              <FormControlLabel value="A" control={<Radio />} label="True" />
              <FormControlLabel value="B" control={<Radio />} label="False" />
            </RadioGroup>
          </FormControl>
        );

      case 'FILL_IN_BLANK':
        return (
          <FormControl fullWidth>
            <FormLabel component="legend">{question.question}</FormLabel>
            <TextField
              value={userAnswer}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              placeholder="Enter your answer"
              fullWidth
              margin="normal"
            />
          </FormControl>
        );

      case 'ESSAY':
        return (
          <FormControl fullWidth>
            <FormLabel component="legend">{question.question}</FormLabel>
            <TextField
              value={userAnswer}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              placeholder="Write your answer here"
              multiline
              rows={4}
              fullWidth
              margin="normal"
            />
          </FormControl>
        );

      default:
        return null;
    }
  };

  const renderResults = () => {
    if (!testResults) return null;

    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Stack spacing={3}>
              {/* Test Summary */}
              <Box>
                <Typography variant="h4" sx={{ mb: 2 }}>
                  {t('test_results')}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h3" color={testResults.attempt.passed ? 'success.main' : 'error.main'}>
                        {Math.round(testResults.attempt.percentage)}%
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('score')}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h3">
                        {testResults.attempt.score}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('points_earned')}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h3">
                        {testResults.attempt.timeSpent}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('minutes_spent')}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Chip
                        label={testResults.attempt.passed ? 'PASSED' : 'FAILED'}
                        color={testResults.attempt.passed ? 'success' : 'error'}
                        size="medium"
                      />
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Detailed Results */}
              <Box>
                <Typography variant="h5" sx={{ mb: 2 }}>
                  Question Review
                </Typography>
                <Stack spacing={3}>
                  {testResults.detailedResults.map((result, index) => (
                    <Card key={result.questionId} variant="outlined">
                      <CardContent>
                        <Stack spacing={2}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6">
                              Question {index + 1}
                            </Typography>
                            <Chip
                              label={result.isCorrect ? 'Correct' : 'Incorrect'}
                              color={result.isCorrect ? 'success' : 'error'}
                              size="small"
                            />
                          </Stack>

                          <Typography variant="body1">
                            {result.question}
                          </Typography>

                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Your Answer:
                            </Typography>
                            <Typography variant="body2" sx={{
                              p: 1,
                              bgcolor: result.isCorrect ? 'success.50' : 'error.50',
                              borderRadius: 1
                            }}>
                              {Array.isArray(result.userAnswer)
                                ? result.userAnswer.join(', ')
                                : result.userAnswer}
                            </Typography>
                          </Box>

                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Correct Answer:
                            </Typography>
                            <Typography variant="body2" sx={{
                              p: 1,
                              bgcolor: 'success.50',
                              borderRadius: 1
                            }}>
                              {Array.isArray(result.correctAnswer)
                                ? result.correctAnswer.join(', ')
                                : result.correctAnswer}
                            </Typography>
                          </Box>

                          {result.explanation && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Explanation:
                              </Typography>
                              <Typography variant="body2" sx={{
                                p: 1,
                                bgcolor: 'info.50',
                                borderRadius: 1
                              }}>
                                {result.explanation}
                              </Typography>
                            </Box>
                          )}

                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="body2" color="text.secondary">
                              Points: {result.points} / {result.maxPoints}
                            </Typography>
                          </Stack>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Box>

              <Divider />

              {/* Actions */}
              <Stack direction="row" spacing={2} justifyContent="center">
                <Button
                  variant="contained"
                  onClick={() => navigate(`/dashboard/start-lesson/${courseId}/${lessonId}`)}
                  startIcon={<Iconify icon="solar:arrow-left-bold" />}
                >
                  Back to Lesson
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => navigate(`/dashboard/learning/${courseId}`)}
                  startIcon={<Iconify icon="solar:list-bold" />}
                >
                  Back to Course
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => navigate(`/dashboard/learning/${courseId}`)}>
          Back to Course
        </Button>
      </Container>
    );
  }

  if (showResults) {
    return renderResults();
  }

  if (!quiz) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          No test available for this lesson
        </Alert>
        <Button variant="contained" onClick={() => navigate(`/dashboard/learning/${courseId}`)}>
          Back to Course
        </Button>
      </Container>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <IconButton onClick={() => navigate(`/dashboard/learning/${courseId}`)}>
          <Iconify icon="solar:arrow-left-bold" />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {quiz.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {course?.title} • {lesson?.title}
          </Typography>
        </Box>
      </Stack>

      {!testStarted ? (
        /* Test Start Screen */
        <Card>
          <CardContent>
            <Stack spacing={3} alignItems="center" sx={{ py: 4 }}>
              <Iconify icon="solar:quiz-bold" width={64} color="primary.main" />
              <Typography variant="h5" textAlign="center">
                Ready to take the test?
              </Typography>
              <Typography variant="body1" textAlign="center" color="text.secondary">
                This test contains {quiz.questions.length} questions and you have {quiz.timeLimit} minutes to complete it.
              </Typography>

              <Stack spacing={2} sx={{ width: '100%', maxWidth: 400 }}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Questions:
                  </Typography>
                  <Typography variant="body2">
                    {quiz.questions.length}
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Time Limit:
                  </Typography>
                  <Typography variant="body2">
                    {quiz.timeLimit} minutes
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Passing Score:
                  </Typography>
                  <Typography variant="body2">
                    {quiz.passingScore}%
                  </Typography>
                </Stack>
              </Stack>

              <Button
                variant="contained"
                size="large"
                onClick={handleStartTest}
                startIcon={<Iconify icon="solar:play-circle-bold" />}
              >
                Start Test
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        /* Test Interface */
        <Grid container spacing={3}>
          {/* Test Content */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                {/* Progress Bar */}
                <Box sx={{ mb: 3 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Question {currentQuestionIndex + 1} of {quiz.questions.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {Math.round(progress)}%
                    </Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 1 }} />
                </Box>

                {/* Question */}
                <Box sx={{ mb: 3 }}>
                  {renderQuestion(currentQuestion)}
                </Box>

                {/* Navigation */}
                <Stack direction="row" justifyContent="space-between">
                  <Button
                    variant="outlined"
                    startIcon={<Iconify icon="solar:arrow-left-bold" />}
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<Iconify icon="solar:arrow-right-bold" />}
                    onClick={handleNextQuestion}
                    disabled={currentQuestionIndex === quiz.questions.length - 1}
                  >
                    Next
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              {/* Timer */}
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Iconify icon="solar:clock-circle-bold" width={24} color="primary.main" />
                    <Box>
                      <Typography variant="h6">
                        {formatTime(timeRemaining)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Time Remaining
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              {/* Question Navigation */}
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Questions
                  </Typography>
                  <Grid container spacing={1}>
                    {quiz.questions.map((_, index) => (
                      <Grid item xs={4} key={index}>
                        <Button
                          variant={currentQuestionIndex === index ? 'contained' : 'outlined'}
                          size="small"
                          onClick={() => handleGoToQuestion(index)}
                          sx={{ minWidth: 40 }}
                        >
                          {index + 1}
                        </Button>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <Card>
                <CardContent>
                  <Button
                    variant="contained"
                    color="success"
                    fullWidth
                    onClick={handleSubmitTest}
                    disabled={submitting}
                    startIcon={<Iconify icon="solar:check-circle-bold" />}
                  >
                    {submitting ? 'Submitting...' : 'Submit Test'}
                  </Button>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
