import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Paper,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  ExpandMore as ExpandMoreIcon,
  Quiz as QuizIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { useTranslate } from 'src/locales';
import { quizApi, Quiz, CreateQuizRequest, CreateQuestionRequest } from '../api/quiz.api';
import { courseApi, Course } from '../api/course.api';
import { lessonApi, Lesson } from '../api/lesson.api';

const TestManagement: React.FC = () => {
  const { t } = useTranslate();
  const { enqueueSnackbar } = useSnackbar();

  // State management
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isInQuestionForm, setIsInQuestionForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [lessonFilter, setLessonFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Form states
  const [newQuiz, setNewQuiz] = useState<CreateQuizRequest>({
    lessonId: '',
    title: '',
    description: '',
    timeLimit: 30,
    passingScore: 70,
    maxAttempts: 0,
    isPublished: false,
  });

  const [newQuestion, setNewQuestion] = useState<CreateQuestionRequest>({
    question: '',
    type: 'MULTIPLE_CHOICE',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    points: 1,
    order: 1,
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 Loading test management data...');
      const [quizzesData, coursesData, lessonsData] = await Promise.all([
        quizApi.getAllQuizzes(),
        courseApi.getCourses(),
        lessonApi.getLessons()
      ]);

      console.log('📊 Quizzes data:', quizzesData);
      console.log('📚 Courses data:', coursesData);
      console.log('📖 Lessons data:', lessonsData);

      // Sort quizzes chronologically (oldest first)
      const sortedQuizzes = (quizzesData || []).sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      setQuizzes(sortedQuizzes);
      setCourses(coursesData || []);
      setLessons(lessonsData || []);

      console.log('✅ Data loaded successfully');
    } catch (err) {
      console.error('❌ Error loading data:', err);
      setError('Failed to load data');
      enqueueSnackbar('Failed to load data', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  // Get course ID from lesson ID
  const getCourseIdFromLesson = useCallback((lessonId: string) => {
    const lesson = (lessons || []).find(l => l.id === lessonId);
    return lesson?.courseId || '';
  }, [lessons]);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Set course filter when editing a quiz
  useEffect(() => {
    if (selectedQuiz && selectedQuiz.lessonId) {
      const courseId = getCourseIdFromLesson(selectedQuiz.lessonId);
      if (courseId) {
        setCourseFilter(courseId);
      }
    } else if (!selectedQuiz) {
      // Clear filters when no quiz is selected (modal closed)
      setCourseFilter('');
      setLessonFilter('');
    }
  }, [selectedQuiz, getCourseIdFromLesson]);

  // Filter lessons by course
  const getLessonsByCourse = (courseId: string) => (lessons || []).filter(lesson => lesson.courseId === courseId);

  // Filter quizzes based on search and filters
  const filteredQuizzes = (quizzes || []).filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchTerm.toLowerCase());

    // Course filter: check if the quiz's lesson belongs to the selected course
    const matchesCourse = !courseFilter || (() => {
      const lesson = (lessons || []).find(l => l.id === quiz.lessonId);
      return lesson && lesson.courseId === courseFilter;
    })();

    // Lesson filter: check if the quiz belongs to the selected lesson
    const matchesLesson = !lessonFilter || quiz.lessonId === lessonFilter;

    const matchesStatus = !statusFilter ||
      (statusFilter === 'published' && quiz.isPublished) ||
      (statusFilter === 'draft' && !quiz.isPublished);

    return matchesSearch && matchesCourse && matchesLesson && matchesStatus;
  });

  // Debug logging
  console.log('🔍 Filtered quizzes:', filteredQuizzes.length, 'out of', quizzes?.length || 0);
  console.log('🔍 Search term:', searchTerm);
  console.log('🔍 Course filter:', courseFilter);
  console.log('🔍 Lesson filter:', lessonFilter);
  console.log('🔍 Status filter:', statusFilter);
  console.log('🔍 Selected quiz:', selectedQuiz?.title || 'None');
  console.log('🔍 All quizzes:', quizzes?.map(q => ({ title: q.title, lessonId: q.lessonId })) || []);
  console.log('🔍 All lessons:', lessons?.map(l => ({ id: l.id, title: l.title, courseId: l.courseId })) || []);
  console.log('🔍 All courses:', courses?.map(c => ({ id: c.id, title: c.title })) || []);

  // Create or Update quiz
  const handleCreateQuiz = async () => {
    try {
      setIsCreating(true);

      if (isEditMode && selectedQuiz) {
        // Update existing quiz
        const updatedQuiz = await quizApi.updateQuiz(selectedQuiz.id, {
          title: selectedQuiz.title,
          description: selectedQuiz.description,
          lessonId: selectedQuiz.lessonId,
          timeLimit: selectedQuiz.timeLimit,
          passingScore: selectedQuiz.passingScore,
          maxAttempts: selectedQuiz.maxAttempts,
          isPublished: selectedQuiz.isPublished,
        });
        setQuizzes(prev => prev.map(quiz => quiz.id === selectedQuiz.id ? updatedQuiz : quiz));
        setShowCreateForm(false);
        setIsEditMode(false);
        enqueueSnackbar('Quiz updated successfully', { variant: 'success' });
      } else {
        // Create new quiz
        const createdQuiz = await quizApi.createQuiz(newQuiz);
        setQuizzes(prev => [...prev, createdQuiz]);
        setShowCreateForm(false);

        // Auto-select the created quiz for adding questions
        setSelectedQuiz(createdQuiz);
        setShowQuestionForm(true);

        setNewQuiz({
          lessonId: '',
          title: '',
          description: '',
          timeLimit: 30,
          passingScore: 70,
          maxAttempts: 0,
          isPublished: false,
        });
        enqueueSnackbar('Quiz created successfully! You can now add questions.', { variant: 'success' });
      }
    } catch (err) {
      enqueueSnackbar(isEditMode ? 'Failed to update quiz' : 'Failed to create quiz', { variant: 'error' });
    } finally {
      setIsCreating(false);
    }
  };

  // Delete quiz
  const handleDeleteQuiz = async (quizId: string) => {
    try {
      setIsDeleting(quizId);
      await quizApi.deleteQuiz(quizId);
      setQuizzes(prev => prev.filter(quiz => quiz.id !== quizId));
      enqueueSnackbar('Quiz deleted successfully', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to delete quiz', { variant: 'error' });
    } finally {
      setIsDeleting(null);
    }
  };

  // Add question to quiz
  const handleAddQuestion = async () => {
    if (!selectedQuiz) {
      enqueueSnackbar('Please select a test first', { variant: 'warning' });
      return;
    }

    try {
      // Set the correct order for the question
      const questionWithOrder = {
        ...newQuestion,
        order: selectedQuiz.questions.length + 1,
      };

      const updatedQuiz = await quizApi.addQuestionToQuiz(selectedQuiz.id, questionWithOrder);
      setQuizzes(prev => prev.map(quiz => quiz.id === selectedQuiz.id ? updatedQuiz : quiz));
      setSelectedQuiz(updatedQuiz);
      setShowQuestionForm(false);
      setIsInQuestionForm(false);
      setNewQuestion({
        question: '',
        type: 'MULTIPLE_CHOICE',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: '',
        points: 1,
        order: 1,
      });
      enqueueSnackbar('Question added successfully', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to add question', { variant: 'error' });
    }
  };


  // Delete question
  const handleDeleteQuestion = async (questionId: string) => {
    if (!selectedQuiz) return;

    try {
      const updatedQuiz = await quizApi.removeQuestionFromQuiz(selectedQuiz.id, questionId);
      setQuizzes(prev => prev.map(quiz => quiz.id === selectedQuiz.id ? updatedQuiz : quiz));
      setSelectedQuiz(updatedQuiz);
      enqueueSnackbar('Question deleted successfully', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to delete question', { variant: 'error' });
    }
  };

  // Toggle quiz status
  const handleToggleStatus = async (quiz: Quiz) => {
    try {
      const updatedQuiz = await quizApi.updateQuiz(quiz.id, { isPublished: !quiz.isPublished });
      setQuizzes(prev => prev.map(q => q.id === quiz.id ? updatedQuiz : q));
      enqueueSnackbar(`Quiz ${updatedQuiz.isPublished ? 'published' : 'unpublished'} successfully`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Failed to update quiz status', { variant: 'error' });
    }
  };

  // Get course name by lesson ID
  const getCourseName = (lessonId: string) => {
    const lesson = (lessons || []).find(l => l.id === lessonId);
    if (lesson) {
      const course = (courses || []).find(c => c.id === lesson.courseId);
      return course?.title || 'Unknown Course';
    }
    return 'Unknown Course';
  };

  // Get lesson name by ID
  const getLessonName = (lessonId: string) => {
    const lesson = (lessons || []).find(l => l.id === lessonId);
    return lesson?.title || 'Unknown Lesson';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">{t('test_management')}</Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => {
                setIsInQuestionForm(true);
                setShowQuestionForm(true);
              }}
            >
              {t('add_question')}
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setSelectedQuiz(null);
                setIsEditMode(false);
                setShowCreateForm(true);
              }}
            >
              {t('create_test')}
            </Button>
          </Stack>
        </Stack>

        {/* Filters */}
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Search quizzes"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Course</InputLabel>
                  <Select
                    value={courseFilter}
                    onChange={(e) => {
                      setCourseFilter(e.target.value);
                      setLessonFilter('');
                    }}
                  >
                    <MenuItem value="">All Courses</MenuItem>
                    {(courses || []).map((course) => (
                      <MenuItem key={course.id} value={course.id}>
                        {course.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Lesson</InputLabel>
                  <Select
                    value={lessonFilter}
                    onChange={(e) => setLessonFilter(e.target.value)}
                    disabled={!courseFilter}
                  >
                    <MenuItem value="">All Lessons</MenuItem>
                    {getLessonsByCourse(courseFilter).map((lesson) => (
                      <MenuItem key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="published">Published</MenuItem>
                    <MenuItem value="draft">Draft</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Quizzes List */}
        {filteredQuizzes.length === 0 ? (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No tests found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {quizzes.length === 0
                ? "Create your first test to get started"
                : "Try adjusting your search or filter criteria"
              }
            </Typography>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {filteredQuizzes.map((quiz) => (
              <Grid item xs={12} md={6} lg={4} key={quiz.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3,
                    }
                  }}
                >
                  {/* Header with Title and Status */}
                  <CardContent sx={{ pb: 1 }}>
                    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 600,
                          lineHeight: 1.3,
                          flex: 1,
                          minWidth: 0
                        }}
                      >
                        {quiz.title}
                      </Typography>
                      <Chip
                        label={quiz.isPublished ? 'Published' : 'Draft'}
                        color={quiz.isPublished ? 'success' : 'default'}
                        size="small"
                        sx={{ flexShrink: 0 }}
                      />
                    </Stack>

                    {/* Description */}
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mt: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.4
                      }}
                    >
                      {quiz.description}
                    </Typography>
                  </CardContent>

                  {/* Course and Lesson Info */}
                  <CardContent sx={{ pt: 0, pb: 1 }}>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: '60px' }}>
                          Course:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {getCourseName(quiz.lessonId)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: '60px' }}>
                          Lesson:
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {getLessonName(quiz.lessonId)}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>

                  {/* Stats Grid */}
                  <CardContent sx={{ pt: 0, pb: 1 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600 }}>
                            {quiz.questions.length}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Questions
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                          <Typography variant="h6" color="secondary.main" sx={{ fontWeight: 600 }}>
                            {quiz.timeLimit}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Minutes
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                          <Typography variant="h6" color="success.main" sx={{ fontWeight: 600 }}>
                            {quiz.passingScore}%
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Passing
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={6}>
                        <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                          <Typography variant="h6" color="info.main" sx={{ fontWeight: 600 }}>
                            {quiz.totalPoints}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Points
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>

                  {/* Actions */}
                  <CardActions sx={{ mt: 'auto', pt: 0, px: 2, pb: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ViewIcon />}
                        onClick={() => {
                          setSelectedQuiz(quiz);
                          setIsEditMode(false);
                        }}
                        sx={{ flex: 1 }}
                      >
                        View
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<EditIcon />}
                        onClick={() => {
                          setSelectedQuiz(quiz);
                          setIsEditMode(true);
                          setShowCreateForm(true);
                        }}
                        sx={{ flex: 1 }}
                      >
                        Edit
                      </Button>
                    </Stack>
                  </CardActions>

                  {/* Secondary Actions */}
                  <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                    <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
                      <Button
                        size="small"
                        color={quiz.isPublished ? 'warning' : 'success'}
                        variant="contained"
                        onClick={() => handleToggleStatus(quiz)}
                        sx={{ flex: 1 }}
                      >
                        {quiz.isPublished ? 'Unpublish' : 'Publish'}
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        variant="outlined"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        disabled={isDeleting === quiz.id}
                        sx={{ flex: 1 }}
                      >
                        {isDeleting === quiz.id ? <CircularProgress size={16} /> : 'Delete'}
                      </Button>
                    </Stack>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Create/Edit Quiz Dialog */}
        <Dialog open={showCreateForm} onClose={() => {
          setShowCreateForm(false);
          if (!isEditMode) {
            setSelectedQuiz(null);
          }
          setIsEditMode(false);
        }} maxWidth="md" fullWidth>
          <DialogTitle>
            {selectedQuiz ? 'Edit Test' : 'Create New Test'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Test Title"
                value={isEditMode && selectedQuiz ? selectedQuiz.title : newQuiz.title}
                onChange={(e) => {
                  if (isEditMode && selectedQuiz) {
                    setSelectedQuiz({ ...selectedQuiz, title: e.target.value });
                  } else {
                    setNewQuiz({ ...newQuiz, title: e.target.value });
                  }
                }}
              />

              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={isEditMode && selectedQuiz ? selectedQuiz.description : newQuiz.description}
                onChange={(e) => {
                  if (isEditMode && selectedQuiz) {
                    setSelectedQuiz({ ...selectedQuiz, description: e.target.value });
                  } else {
                    setNewQuiz({ ...newQuiz, description: e.target.value });
                  }
                }}
              />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Course</InputLabel>
                    <Select
                      value={isEditMode && selectedQuiz ? getCourseIdFromLesson(selectedQuiz.lessonId) : courseFilter}
                      onChange={(e) => {
                        const courseId = e.target.value;
                        setCourseFilter(courseId);
                        // Clear lesson selection when course changes
                        if (isEditMode && selectedQuiz) {
                          setSelectedQuiz({ ...selectedQuiz, lessonId: '' });
                        } else {
                          setNewQuiz({ ...newQuiz, lessonId: '' });
                        }
                      }}
                    >
                      <MenuItem value="">Select a Course</MenuItem>
                      {(courses || []).map((course) => (
                        <MenuItem key={course.id} value={course.id}>
                          {course.title}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Lesson</InputLabel>
                    <Select
                      value={isEditMode && selectedQuiz ? selectedQuiz.lessonId : newQuiz.lessonId}
                      onChange={(e) => {
                        if (isEditMode && selectedQuiz) {
                          setSelectedQuiz({ ...selectedQuiz, lessonId: e.target.value });
                        } else {
                          setNewQuiz({ ...newQuiz, lessonId: e.target.value });
                        }
                      }}
                      disabled={!courseFilter && !isEditMode}
                    >
                      <MenuItem value="">Select a Lesson</MenuItem>
                      {getLessonsByCourse(courseFilter || (selectedQuiz ? getCourseIdFromLesson(selectedQuiz.lessonId) : '')).map((lesson) => (
                        <MenuItem key={lesson.id} value={lesson.id}>
                          {lesson.title}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label="Time Limit (minutes)"
                    type="number"
                    value={isEditMode && selectedQuiz ? selectedQuiz.timeLimit : newQuiz.timeLimit}
                    onChange={(e) => {
                      if (isEditMode && selectedQuiz) {
                        setSelectedQuiz({ ...selectedQuiz, timeLimit: parseInt(e.target.value, 10) });
                      } else {
                        setNewQuiz({ ...newQuiz, timeLimit: parseInt(e.target.value, 10) });
                      }
                    }}
                  />
                </Grid>

                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label="Passing Score (%)"
                    type="number"
                    value={isEditMode && selectedQuiz ? selectedQuiz.passingScore : newQuiz.passingScore}
                    onChange={(e) => {
                      if (isEditMode && selectedQuiz) {
                        setSelectedQuiz({ ...selectedQuiz, passingScore: parseInt(e.target.value, 10) });
                      } else {
                        setNewQuiz({ ...newQuiz, passingScore: parseInt(e.target.value, 10) });
                      }
                    }}
                  />
                </Grid>

                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    label="Max Attempts"
                    type="number"
                    value={isEditMode && selectedQuiz ? selectedQuiz.maxAttempts : newQuiz.maxAttempts}
                    onChange={(e) => {
                      if (isEditMode && selectedQuiz) {
                        setSelectedQuiz({ ...selectedQuiz, maxAttempts: parseInt(e.target.value, 10) });
                      } else {
                        setNewQuiz({ ...newQuiz, maxAttempts: parseInt(e.target.value, 10) });
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setShowCreateForm(false);
              if (!isEditMode) {
                setSelectedQuiz(null);
              }
              setIsEditMode(false);
            }}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleCreateQuiz}
              disabled={isCreating}
            >
              {(() => {
                if (isCreating) {
                  return <CircularProgress size={20} />;
                }
                if (isEditMode) {
                  return 'Update Test';
                }
                return 'Create Test';
              })()}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Question Management Dialog */}
        {selectedQuiz && (
          <Dialog open={!!selectedQuiz && !isEditMode && !isInQuestionForm} onClose={() => {
            if (!isEditMode && !isInQuestionForm) {
              setSelectedQuiz(null);
            }
          }} maxWidth="lg" fullWidth>
            <DialogTitle>
              <Stack direction="row" alignItems="center" spacing={2}>
                <QuizIcon />
                <Typography variant="h6">{selectedQuiz.title}</Typography>
                <Chip
                  label={selectedQuiz.isPublished ? 'Published' : 'Draft'}
                  color={selectedQuiz.isPublished ? 'success' : 'default'}
                />
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={3}>
                {/* Quiz Info */}
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>Quiz Information</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Description:</strong> {selectedQuiz.description}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Time Limit:</strong> {selectedQuiz.timeLimit} minutes</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Passing Score:</strong> {selectedQuiz.passingScore}%</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2"><strong>Total Points:</strong> {selectedQuiz.totalPoints}</Typography>
                    </Grid>
                  </Grid>
                </Paper>

                {/* Questions List */}
                <Typography variant="h6">Questions ({selectedQuiz.questions.length})</Typography>

                {selectedQuiz.questions.length === 0 ? (
                  <Alert severity="info">No questions added yet. Click &quot;Add Question&quot; to get started.</Alert>
                ) : (
                  <Stack spacing={2}>
                    {selectedQuiz.questions.map((question, index) => (
                      <Accordion key={question.id}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
                            <Typography variant="subtitle1">
                              Q{index + 1}: {question.question}
                            </Typography>
                            <Chip label={question.type} size="small" />
                            <Chip label={`${question.points} pts`} size="small" color="primary" />
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Stack spacing={2}>
                            <Typography variant="body2"><strong>Question:</strong> {question.question}</Typography>

                            {question.type === 'MULTIPLE_CHOICE' && question.options && (
                              <Box>
                                <Typography variant="body2" gutterBottom><strong>Options:</strong></Typography>
                                {question.options.map((option, optIndex) => (
                                  <Typography key={optIndex} variant="body2" sx={{ ml: 2 }}>
                                    {String.fromCharCode(65 + optIndex)}. {option}
                                  </Typography>
                                ))}
                              </Box>
                            )}

                            <Typography variant="body2">
                              <strong>Correct Answer:</strong> {Array.isArray(question.correctAnswer)
                                ? question.correctAnswer.join(', ')
                                : question.correctAnswer}
                            </Typography>

                            {question.explanation && (
                              <Typography variant="body2">
                                <strong>Explanation:</strong> {question.explanation}
                              </Typography>
                            )}

                            <Stack direction="row" spacing={1}>
                              <Button
                                size="small"
                                startIcon={<EditIcon />}
                                onClick={() => {
                                  setNewQuestion({
                                    question: question.question,
                                    type: question.type,
                                    options: question.options || ['', '', '', ''],
                                    correctAnswer: Array.isArray(question.correctAnswer)
                                      ? question.correctAnswer.join(', ')
                                      : question.correctAnswer,
                                    explanation: question.explanation || '',
                                    points: question.points,
                                    order: question.order,
                                  });
                                  setShowQuestionForm(true);
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                color="error"
                                startIcon={<DeleteIcon />}
                                onClick={() => handleDeleteQuestion(question.id)}
                              >
                                Delete
                              </Button>
                            </Stack>
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Stack>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => {
                if (!isEditMode) {
                  setSelectedQuiz(null);
                }
              }}>Close</Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setIsInQuestionForm(false); // Not from main page
                  setShowQuestionForm(true);
                }}
              >
                Add Question
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {/* Add/Edit Question Dialog */}
        <Dialog open={showQuestionForm} onClose={() => {
          setShowQuestionForm(false);
          setIsInQuestionForm(false);
          // Don't clear selectedQuiz here as it might be needed for the view modal
        }} maxWidth="md" fullWidth>
          <DialogTitle>Add New Question</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              {/* Test Selection */}
              <FormControl fullWidth>
                <InputLabel>Select Test *</InputLabel>
                <Select
                  value={selectedQuiz?.id || ''}
                  onChange={(e) => {
                    const quizId = e.target.value;
                    const quiz = quizzes.find(q => q.id === quizId);
                    setSelectedQuiz(quiz || null);
                  }}
                  error={!selectedQuiz}
                >
                  <MenuItem value="">Select a Test</MenuItem>
                  {quizzes.map((quiz) => (
                    <MenuItem key={quiz.id} value={quiz.id}>
                      {quiz.title}
                    </MenuItem>
                  ))}
                </Select>
                {selectedQuiz && (
                  <Typography variant="caption" color="success.main" sx={{ mt: 0.5 }}>
                    ✓ Adding question to: {selectedQuiz.title}
                  </Typography>
                )}
              </FormControl>

              <TextField
                fullWidth
                label="Question"
                multiline
                rows={3}
                value={newQuestion.question}
                onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })}
              />

              <FormControl fullWidth>
                <InputLabel>Question Type</InputLabel>
                <Select
                  value={newQuestion.type}
                  onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value as any })}
                >
                  <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
                  <MenuItem value="TRUE_FALSE">True/False</MenuItem>
                  <MenuItem value="FILL_IN_BLANK">Fill in the Blank</MenuItem>
                  <MenuItem value="ESSAY">Essay</MenuItem>
                </Select>
              </FormControl>

              {newQuestion.type === 'MULTIPLE_CHOICE' && (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>Options</Typography>
                  {newQuestion.options?.map((option, index) => (
                    <TextField
                      key={index}
                      fullWidth
                      label={`Option ${String.fromCharCode(65 + index)}`}
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...(newQuestion.options || [])];
                        newOptions[index] = e.target.value;
                        setNewQuestion({ ...newQuestion, options: newOptions });
                      }}
                      sx={{ mb: 1 }}
                    />
                  ))}
                </Box>
              )}

              <TextField
                fullWidth
                label="Correct Answer"
                value={newQuestion.correctAnswer}
                onChange={(e) => setNewQuestion({ ...newQuestion, correctAnswer: e.target.value })}
                helperText={newQuestion.type === 'MULTIPLE_CHOICE' ? 'Enter the letter (A, B, C, D) of the correct option' : ''}
              />

              <TextField
                fullWidth
                label="Explanation (Optional)"
                multiline
                rows={2}
                value={newQuestion.explanation}
                onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
              />

              <TextField
                fullWidth
                label="Points"
                type="number"
                value={newQuestion.points}
                onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value, 10) })}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => {
              setShowQuestionForm(false);
              setIsInQuestionForm(false);
            }}>Cancel</Button>
            <Button
              variant="contained"
              onClick={handleAddQuestion}
              disabled={!selectedQuiz || !newQuestion.question || !newQuestion.correctAnswer}
            >
              Add Question
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Box>
  );
};

export default TestManagement;