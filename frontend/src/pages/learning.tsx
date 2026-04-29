import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

import { useTranslate } from 'src/locales';
import { courseApi, Course } from 'src/api/course.api';
import { lessonApi, Lesson } from 'src/api/lesson.api';
import { lessonAttemptApi, LessonAttempt } from 'src/api/lesson-attempt.api';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function LearningView() {
  const { t } = useTranslate();
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonAttempts, setLessonAttempts] = useState<LessonAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate course progress
  const calculateCourseProgress = () => {
    if (!lessons.length || !lessonAttempts.length) {
      return { completedCount: 0, totalCount: lessons.length, progress: 0 };
    }

    const completedLessons = lessonAttempts.filter(attempt =>
      attempt.status === 'COMPLETED'
    );

    const completedCount = completedLessons.length;
    const totalCount = lessons.length;
    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    console.log('🔍 Frontend - Course Progress Calculation:');
    console.log('  - Total lessons:', totalCount);
    console.log('  - Completed lessons:', completedCount);
    console.log('  - Progress:', `${progress}%`);
    console.log('  - Lesson attempts:', lessonAttempts.map(a => ({
      lessonId: a.lessonId,
      status: a.status
    })));

    return { completedCount, totalCount, progress };
  };

  const courseProgress = calculateCourseProgress();

  // Recalculate progress when lesson attempts change
  useEffect(() => {
    console.log('🔍 Frontend - Lesson attempts changed, recalculating progress...');
  }, [lessonAttempts, lessons]);

  // Load course and lessons data
  useEffect(() => {
    const loadData = async () => {
      if (!courseId) return;

      try {
        setLoading(true);
        setError(null);

        // Load course details
        const courseData = await courseApi.getCourseById(courseId);
        setCourse(courseData);

        // Load published lessons for this course
        const lessonsData = await lessonApi.getPublishedLessons(courseId);
        console.log('🔍 Frontend - CourseId:', courseId);
        console.log('🔍 Frontend - Lessons received:', lessonsData.length);
        console.log('🔍 Frontend - Lesson titles:', lessonsData.map(l => l.title));
        setLessons(lessonsData);

        // Load user lesson attempts
        try {
          console.log('🔍 Frontend - Loading lesson attempts...');
          const attempts = await lessonAttemptApi.getUserCourseProgress(courseId);
          setLessonAttempts(attempts);
          console.log('🔍 Frontend - Lesson attempts loaded successfully:', attempts.length);
          console.log('🔍 Frontend - Attempt details:', attempts.map(a => ({
            lessonId: a.lessonId,
            status: a.status,
            progress: a.progress
          })));
        } catch (err) {
          console.error('🔍 Frontend - Failed to load lesson attempts:', err);
          console.error('🔍 Frontend - Error details:', err.response?.data);
        }

        // TODO: Load user lesson progress and test results
        // This will be implemented when we have the progress tracking API

      } catch (err: any) {
        console.error('Failed to load course data:', err);
        setError(err.message || 'Failed to load course data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [courseId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'primary';
      case 'Not Started':
        return 'default';
      default:
        return 'default';
    }
  };

  const getTestStatusColor = (testStatus: string) => {
    switch (testStatus) {
      case 'Passed':
        return 'success';
      case 'Failed':
        return 'error';
      case 'Available':
        return 'primary';
      case 'Locked':
        return 'default';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (lesson: Lesson) => {
    // Determine type based on media files
    if (lesson.mediaFiles && lesson.mediaFiles.length > 0) {
      const hasVideo = lesson.mediaFiles.some(file => file.type === 'VIDEO');
      const hasAudio = lesson.mediaFiles.some(file => file.type === 'AUDIO');
      const hasImage = lesson.mediaFiles.some(file => file.type === 'IMAGE');
      const hasPdf = lesson.mediaFiles.some(file => file.type === 'PDF');

      if (hasVideo) return 'solar:play-circle-bold';
      if (hasAudio) return 'solar:headphones-bold';
      if (hasImage) return 'solar:image-bold';
      if (hasPdf) return 'solar:document-text-bold';
    }
    return 'solar:document-text-bold';
  };

  const getLessonStatus = (lesson: Lesson) => {
    const attempt = lessonAttempts.find(a => a.lessonId === lesson.id);
    if (!attempt) return 'Not Started';

    switch (attempt.status) {
      case 'COMPLETED':
        return 'Completed';
      case 'IN_PROGRESS':
        return 'In Progress';
      default:
        return 'Not Started';
    }
  };

  const isPreviousLessonCompleted = (lesson: Lesson) => {
    // Get all lessons sorted by order
    const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);
    const currentIndex = sortedLessons.findIndex(l => l.id === lesson.id);

    // First lesson is always available
    if (currentIndex === 0) return true;

    // Check if previous lesson is completed
    const previousLesson = sortedLessons[currentIndex - 1];
    if (!previousLesson) return true;

    const previousAttempt = lessonAttempts.find(a => a.lessonId === previousLesson.id);
    return previousAttempt?.status === 'COMPLETED';
  };

  const getTestStatus = (lesson: Lesson): 'Locked' | 'Available' | 'Passed' | 'Failed' => {
    const attempt = lessonAttempts.find(a => a.lessonId === lesson.id);
    if (!attempt || attempt.status !== 'COMPLETED') return 'Locked';

    // TODO: Check if test exists and user has taken it
    // For now, return Available as default
    // In the future, this should check actual test results
    return 'Available';
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const handleLessonClick = (lessonId: string) => {
    console.log('Opening lesson:', lessonId);
    navigate(`/dashboard/start-lesson/${courseId}/${lessonId}`);
  };

  const handleTestClick = (lessonId: string, testStatus: string) => {
    if (testStatus === 'Available' || testStatus === 'Failed') {
      console.log('Starting test for lesson:', lessonId);
      // TODO: Navigate to test page
    } else if (testStatus === 'Passed') {
      console.log('Viewing test results for lesson:', lessonId);
      // TODO: Navigate to test results page
    }
  };

  const renderLessonButton = (lesson: Lesson) => {
    const status = getLessonStatus(lesson);
    const canStart = isPreviousLessonCompleted(lesson);

    if (status === 'Completed') {
      return (
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:eye-bold" />}
          disabled
          sx={{ flex: 1 }}
        >
          {t('completed')}
        </Button>
      );
    }

    if (status === 'In Progress') {
      return (
        <Button
          variant="contained"
          startIcon={<Iconify icon="solar:play-circle-bold" />}
          onClick={() => handleLessonClick(lesson.id)}
          sx={{ flex: 1 }}
        >
          {t('continue_lesson')}
        </Button>
      );
    }

    // Check if lesson can be started (previous lesson completed)
    if (!canStart) {
      return (
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:lock-bold" />}
          disabled
          sx={{ flex: 1 }}
        >
          {t('lesson_locked')}
        </Button>
      );
    }

    return (
      <Button
        variant="contained"
        startIcon={<Iconify icon="solar:play-circle-bold" />}
        onClick={() => handleLessonClick(lesson.id)}
        sx={{ flex: 1 }}
      >
        {t('start_lesson')}
      </Button>
    );
  };

  const renderTestButton = (lesson: Lesson) => {
    const testStatus = getTestStatus(lesson);

    if (testStatus === 'Passed') {
      return (
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:star-bold" />}
          onClick={() => handleTestClick(lesson.id, testStatus)}
          sx={{ flex: 1 }}
        >
          {t('view_results')}
        </Button>
      );
    }

    if (testStatus === 'Available') {
      return (
        <Button
          variant="contained"
          startIcon={<Iconify icon="solar:clipboard-text-bold" />}
          onClick={() => handleTestClick(lesson.id, testStatus)}
          sx={{ flex: 1 }}
        >
          {t('take_test')}
        </Button>
      );
    }

    if (testStatus === 'Failed') {
      return (
        <Button
          variant="outlined"
          color="error"
          startIcon={<Iconify icon="solar:refresh-bold" />}
          onClick={() => handleTestClick(lesson.id, testStatus)}
          sx={{ flex: 1 }}
        >
          {t('retake_test')}
        </Button>
      );
    }

    return (
      <Button
        variant="outlined"
        startIcon={<Iconify icon="solar:lock-bold" />}
        disabled
        sx={{ flex: 1 }}
      >
        {t('test_locked')}
      </Button>
    );
  };

  const handleBackToCourses = () => {
    navigate('/dashboard/my-courses');
  };

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:arrow-left-bold" />}
          onClick={handleBackToCourses}
        >
          {t('back_to_courses')}
        </Button>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container maxWidth="xl">
        <Alert severity="warning" sx={{ mb: 3 }}>
          Course not found
        </Alert>
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:arrow-left-bold" />}
          onClick={handleBackToCourses}
        >
          {t('back_to_courses')}
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
        <Button
          variant="outlined"
          startIcon={<Iconify icon="solar:arrow-left-bold" />}
          onClick={handleBackToCourses}
        >
          {t('back_to_courses')}
        </Button>
        <Divider orientation="vertical" flexItem />
        <Box>
          <Typography variant="h4" gutterBottom>
            {course.title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {course.description}
          </Typography>
        </Box>
      </Stack>

      {/* Course Progress Card */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6">
              {t('course_progress')}
            </Typography>
            <Chip
              label={`${courseProgress.completedCount}/${courseProgress.totalCount} ${t('lessons')}`}
              color="primary"
              variant="outlined"
            />
          </Stack>

          <Box sx={{ mb: 2 }}>
            <LinearProgress
              variant="determinate"
              value={courseProgress.progress}
              color="primary"
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Stack direction="row" spacing={4}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="solar:user-bold" width={16} />
              <Typography variant="body2" color="text.secondary">
                {course.instructor}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="solar:clock-circle-bold" width={16} />
              <Typography variant="body2" color="text.secondary">
                {formatDuration(course.duration)}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="solar:category-bold" width={16} />
              <Typography variant="body2" color="text.secondary">
                {course.category}
              </Typography>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Lessons List */}
      <Typography variant="h5" sx={{ mb: 3 }}>
        {t('lessons')} ({lessons.length})
      </Typography>

      <Grid container spacing={3}>
        {lessons.map((lesson) => {
          const status = getLessonStatus(lesson);
          const testStatus = getTestStatus(lesson);

          return (
            <Grid item xs={12} md={6} lg={4} key={lesson.id}>
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 4,
                  },
                }}
                onClick={() => handleLessonClick(lesson.id)}
              >
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Iconify icon={getTypeIcon(lesson)} width={20} />
                      <Typography variant="subtitle2" color="text.secondary">
                        Lesson
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <Chip
                        label={status}
                        color={getStatusColor(status)}
                        size="small"
                      />
                      <Chip
                        label={testStatus}
                        color={getTestStatusColor(testStatus)}
                        size="small"
                        variant="outlined"
                      />
                    </Stack>
                  </Stack>

                  <Typography variant="h6" gutterBottom>
                    {lesson.order}. {lesson.title}
                  </Typography>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {lesson.description}
                  </Typography>

                  <Stack direction="row" spacing={3} alignItems="center" sx={{ mb: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Iconify icon="solar:clock-circle-bold" width={16} />
                      <Typography variant="body2" color="text.secondary">
                        {formatDuration(lesson.duration)}
                      </Typography>
                    </Stack>
                    {lesson.mediaFiles && lesson.mediaFiles.length > 0 && (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Iconify icon="solar:document-text-bold" width={16} />
                        <Typography variant="body2" color="text.secondary">
                          {lesson.mediaFiles.length} files
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
                    {renderLessonButton(lesson)}
                    {renderTestButton(lesson)}
                  </Stack>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  );
}
