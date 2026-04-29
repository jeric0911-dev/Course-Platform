import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

import { useTranslate } from 'src/locales';
import { courseApi, Course } from 'src/api/course.api';
import { lessonApi, Lesson } from 'src/api/lesson.api';
import { lessonAttemptApi, LessonAttempt } from 'src/api/lesson-attempt.api';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function StartLessonView() {
  const { t } = useTranslate();
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [lessonAttempt, setLessonAttempt] = useState<LessonAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);

  // Load course and lesson data
  useEffect(() => {
    const loadData = async () => {
      if (!courseId || !lessonId) return;

      try {
        setLoading(true);
        setError(null);

        // Load course details
        const courseData = await courseApi.getCourseById(courseId);
        setCourse(courseData);

        // Load all lessons for the course
        const lessonsData = await lessonApi.getPublishedLessons(courseId);
        setLessons(lessonsData);

        // Find the current lesson
        const currentLesson = lessonsData.find(l => l.id === lessonId);
        if (!currentLesson) {
          setError('Lesson not found');
          return;
        }
        setLesson(currentLesson);

        // Start or get lesson attempt
        try {
          console.log('🔍 Start Lesson - Starting lesson attempt...');
          const attempt = await lessonAttemptApi.startLesson({
            courseId,
            lessonId
          });
          setLessonAttempt(attempt);
          setStartTime(new Date());
          console.log('🔍 Start Lesson - Attempt started successfully:', attempt);
        } catch (err: any) {
          console.error('🔍 Start Lesson - Failed to start lesson attempt:', err);
          console.error('🔍 Start Lesson - Error details:', err.response?.data);

          // Try to get existing attempt if start fails
          try {
            console.log('🔍 Start Lesson - Trying to get existing attempt...');
            const existingAttempt = await lessonAttemptApi.getLessonAttempt(lessonId);
            if (existingAttempt) {
              setLessonAttempt(existingAttempt);
              setStartTime(new Date());
              console.log('🔍 Start Lesson - Found existing attempt:', existingAttempt);
            } else {
              console.error('🔍 Start Lesson - No existing attempt found and cannot create new one');
              setError('Failed to initialize lesson tracking. Please refresh the page.');
            }
          } catch (getErr) {
            console.error('🔍 Start Lesson - Failed to get existing attempt:', getErr);
            setError('Failed to initialize lesson tracking. Please refresh the page.');
          }
        }

        console.log('🔍 Start Lesson - CourseId:', courseId);
        console.log('🔍 Start Lesson - LessonId:', lessonId);
        console.log('🔍 Start Lesson - Lesson found:', !!currentLesson);
        console.log('🔍 Start Lesson - Lesson title:', currentLesson?.title);
        console.log('🔍 Start Lesson - Media files:', currentLesson?.mediaFiles?.length || 0);

      } catch (err: any) {
        console.error('Error loading lesson data:', err);
        setError(err.message || 'Failed to load lesson');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [courseId, lessonId]);

  // Track progress (without time tracking)
  useEffect(() => {
    if (!startTime || !lessonId) return undefined;

    const interval = setInterval(async () => {
      const now = new Date();
      const timeDiff = Math.floor((now.getTime() - startTime.getTime()) / 1000 / 60); // minutes

      // Update progress every 2 minutes
      if (timeDiff > 0 && timeDiff % 2 === 0) {
        try {
          const progress = Math.round(Math.min(100, (timeDiff / (lesson?.duration || 60)) * 100));
          await lessonAttemptApi.updateProgress({
            lessonId,
            progress
          });
        } catch (err) {
          console.error('Failed to update progress:', err);
        }
      }
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [startTime, lessonId, lesson?.duration]);

  const handleBackToCourse = () => {
    navigate(`/dashboard/learning/${courseId}`);
  };

  const handleNextLesson = () => {
    if (!lesson || !lessons.length) return;

    const currentIndex = lessons.findIndex(l => l.id === lesson.id);
    if (currentIndex < lessons.length - 1) {
      const nextLesson = lessons[currentIndex + 1];
      navigate(`/dashboard/start-lesson/${courseId}/${nextLesson.id}`);
    }
  };

  const canNavigateToNext = () => {
    if (!lesson || !lessons.length || !lessonAttempt) return false;

    const currentIndex = lessons.findIndex(l => l.id === lesson.id);
    const isLastLesson = currentIndex >= lessons.length - 1;
    const isCurrentLessonCompleted = lessonAttempt.status === 'COMPLETED';

    return !isLastLesson && isCurrentLessonCompleted;
  };

  const handlePreviousLesson = () => {
    if (!lesson || !lessons.length) return;

    const currentIndex = lessons.findIndex(l => l.id === lesson.id);
    if (currentIndex > 0) {
      const prevLesson = lessons[currentIndex - 1];
      navigate(`/dashboard/start-lesson/${courseId}/${prevLesson.id}`);
    }
  };

  const handleMediaClick = (index: number) => {
    setCurrentMediaIndex(index);
    setMediaDialogOpen(true);
  };

  const handleCompleteLesson = async () => {
    if (!lessonId || !courseId) {
      console.error('🔍 Frontend - No lessonId or courseId provided');
      return;
    }

    try {
      console.log('🔍 Frontend - Completing lesson:', lessonId);

      // If no lesson attempt exists, try to create one first
      if (!lessonAttempt) {
        console.log('🔍 Frontend - No lesson attempt found. Creating one...');
        try {
          const newAttempt = await lessonAttemptApi.startLesson({
            courseId,
            lessonId
          });
          setLessonAttempt(newAttempt);
          console.log('🔍 Frontend - Created new lesson attempt:', newAttempt);
        } catch (createErr: any) {
          console.error('🔍 Frontend - Failed to create lesson attempt:', createErr);
          console.error('🔍 Frontend - Create error details:', createErr.response?.data);
          throw new Error('Failed to create lesson attempt. Please refresh the page and try again.');
        }
      }

      console.log('🔍 Frontend - Current attempt status:', lessonAttempt?.status);
      console.log('🔍 Frontend - Current attempt progress:', lessonAttempt?.progress);

      const result = await lessonAttemptApi.completeLesson({ lessonId });
      console.log('🔍 Frontend - Lesson completion result:', result);

      setLessonAttempt(prev => prev ? { ...prev, status: 'COMPLETED', progress: 100 } : null);
      console.log('Lesson completed successfully');
    } catch (err: any) {
      console.error('🔍 Frontend - Failed to complete lesson:', err);
      console.error('🔍 Frontend - Error details:', err.response?.data);
      console.error('🔍 Frontend - Error status:', err.response?.status);

      // Show user-friendly error message
      if (err.response?.status === 404) {
        console.error('Lesson attempt not found. Please refresh the page and try again.');
      } else if (err.response?.status === 403) {
        console.error('You do not have permission to complete this lesson.');
      } else {
        console.error('An error occurred while completing the lesson. Please try again.');
      }
    }
  };

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'VIDEO':
        return 'solar:play-circle-bold';
      case 'AUDIO':
        return 'solar:headphones-bold';
      case 'IMAGE':
        return 'solar:image-bold';
      case 'PDF':
        return 'solar:document-text-bold';
      default:
        return 'solar:document-text-bold';
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const renderVideoPreview = () => {
    if (!lesson?.mediaFiles || lesson.mediaFiles.length === 0) return null;

    // Find the first video file
    const videoFile = lesson.mediaFiles.find(file => file.type === 'VIDEO');
    if (!videoFile) return null;

    return (
      <Card
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 2,
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 6,
            '& .play-overlay': {
              opacity: 1,
              transform: 'scale(1.1)',
            }
          }
        }}
        onClick={() => handleMediaClick(lesson.mediaFiles.findIndex(f => f.id === videoFile.id))}
      >
        {/* Video Thumbnail */}
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 300,
            background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}
        >
          {/* Video element for thumbnail generation */}
          <video
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.8
            }}
            preload="metadata"
            muted
            onLoadedData={(e) => {
              // Seek to 10% of video for thumbnail
              const video = e.target as HTMLVideoElement;
              video.currentTime = video.duration * 0.1;
            }}
          >
            <source src={videoFile.url} type="video/mp4" />
          </video>

          {/* Play Button Overlay */}
          <Box
            className="play-overlay"
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              opacity: 0.9,
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)'
            }}
          >
            <Iconify icon="solar:play-circle-bold" width={40} />
          </Box>

          {/* Duration Badge */}
          <Chip
            label={formatDuration(lesson.duration || 0)}
            size="small"
            sx={{
              position: 'absolute',
              bottom: 16,
              right: 16,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: 'white',
              fontWeight: 'bold',
              backdropFilter: 'blur(10px)'
            }}
          />
        </Box>

        {/* Video Info */}
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1,
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                flexShrink: 0
              }}
            >
              <Iconify icon="solar:play-circle-bold" width={24} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {videoFile.title || 'Video Lesson'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                VIDEO • {formatDuration(lesson.duration || 0)}
              </Typography>
            </Box>
            <Iconify icon="solar:play-circle-bold" width={20} color="primary.main" />
          </Stack>
        </CardContent>
      </Card>
    );
  };

  const renderMediaFile = (mediaFile: any, index: number) => (
    <Card
      key={index}
      sx={{
        cursor: 'pointer',
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 3
        }
      }}
      onClick={() => handleMediaClick(index)}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: 1,
              bgcolor: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <Iconify icon={getMediaIcon(mediaFile.type)} width={30} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {mediaFile.title || `Media ${index + 1}`}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {mediaFile.type} • {formatDuration(mediaFile.duration || 0)}
            </Typography>
          </Box>
          <Iconify icon="solar:play-circle-bold" width={24} color="primary.main" />
        </Stack>
      </CardContent>
    </Card>
  );

  const renderMediaDialog = () => {
    if (!lesson?.mediaFiles || lesson.mediaFiles.length === 0) return null;

    const currentMedia = lesson.mediaFiles[currentMediaIndex];

    return (
      <Dialog
        open={mediaDialogOpen}
        onClose={() => setMediaDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              {currentMedia?.title || `Media ${currentMediaIndex + 1}`}
            </Typography>
            <IconButton onClick={() => setMediaDialogOpen(false)}>
              <Iconify icon="solar:close-circle-bold" />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            {currentMedia?.type === 'VIDEO' && (
              <video
                controls
                style={{ width: '100%', maxHeight: '400px' }}
                src={currentMedia.url}
              >
                <track kind="captions" src="" label="No captions available" />
                Your browser does not support the video tag.
              </video>
            )}
            {currentMedia?.type === 'AUDIO' && (
              <audio
                controls
                style={{ width: '100%' }}
                src={currentMedia.url}
              >
                <track kind="captions" src="" label="No captions available" />
                Your browser does not support the audio tag.
              </audio>
            )}
            {currentMedia?.type === 'IMAGE' && (
              <img
                src={currentMedia.url}
                alt={currentMedia.title}
                style={{ width: '100%', maxHeight: '400px', objectFit: 'contain' }}
              />
            )}
            {currentMedia?.type === 'PDF' && (
              <iframe
                src={currentMedia.url}
                width="100%"
                height="400px"
                title={currentMedia.title}
              />
            )}
          </Box>
        </DialogContent>
      </Dialog>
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
        <Button variant="contained" onClick={handleBackToCourse}>
          {t('back_to_course')}
        </Button>
      </Container>
    );
  }

  if (!lesson) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Lesson not found
        </Alert>
        <Button variant="contained" onClick={handleBackToCourse}>
          {t('back_to_course')}
        </Button>
      </Container>
    );
  }

  const currentIndex = lessons.findIndex(l => l.id === lesson.id);
  const progress = ((currentIndex + 1) / lessons.length) * 100;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <IconButton onClick={handleBackToCourse}>
          <Iconify icon="solar:arrow-left-bold" />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {lesson.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {course?.title} • Lesson {currentIndex + 1} of {lessons.length}
          </Typography>
        </Box>
      </Stack>

      {/* Progress Bar */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Course Progress
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {Math.round(progress)}%
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 1 }} />
      </Paper>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {t('lesson_content')}
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
                {lesson.content}
              </Typography>

              {/* Video Preview */}
              {renderVideoPreview()}

              {/* Additional Media Files */}
              {lesson.mediaFiles && lesson.mediaFiles.length > 1 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    {t('additional_media')}
                  </Typography>
                  <Stack spacing={2}>
                    {lesson.mediaFiles
                      .filter((mediaFile, index) => {
                        // Show all non-video files and additional video files
                        const isFirstVideo = mediaFile.type === 'VIDEO' &&
                          lesson.mediaFiles.findIndex(f => f.type === 'VIDEO') === index;
                        return !isFirstVideo;
                      })
                      .map((mediaFile, index) => {
                        const originalIndex = lesson.mediaFiles.findIndex(f => f.id === mediaFile.id);
                        return renderMediaFile(mediaFile, originalIndex);
                      })}
                  </Stack>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3}>
            {/* Lesson Info */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {t('lesson_details')}
                </Typography>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      {t('duration')}
                    </Typography>
                    <Typography variant="body2">
                      {formatDuration(lesson.duration)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      {t('order')}
                    </Typography>
                    <Typography variant="body2">
                      {lesson.order}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      {t('status')}
                    </Typography>
                    <Chip
                      label={lesson.isPublished ? t('published') : t('draft')}
                      color={lesson.isPublished ? 'success' : 'default'}
                      size="small"
                    />
                  </Stack>

                  {lessonAttempt && (
                    <>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          {t('progress')}
                        </Typography>
                        <Typography variant="body2">
                          {Math.round(lessonAttempt.progress)}%
                        </Typography>
                      </Stack>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Attempt Status
                        </Typography>
                        <Chip
                          label={lessonAttempt.status.replace('_', ' ')}
                          color={(() => {
                            if (lessonAttempt.status === 'COMPLETED') return 'success';
                            if (lessonAttempt.status === 'IN_PROGRESS') return 'primary';
                            return 'default';
                          })()}
                          size="small"
                        />
                      </Stack>
                    </>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {t('navigation')}
                </Typography>
                <Stack spacing={2}>
                  <Button
                    variant="outlined"
                    startIcon={<Iconify icon="solar:arrow-left-bold" />}
                    onClick={handlePreviousLesson}
                    disabled={currentIndex === 0}
                    fullWidth
                  >
                    {t('previous_lesson')}
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<Iconify icon="solar:arrow-right-bold" />}
                    onClick={handleNextLesson}
                    disabled={!canNavigateToNext()}
                    fullWidth
                    sx={{
                      '&:disabled': {
                        bgcolor: 'grey.300',
                        color: 'grey.500',
                      }
                    }}
                  >
                    {!canNavigateToNext() && lessonAttempt?.status !== 'COMPLETED'
                      ? t('complete_lesson_first')
                      : t('next_lesson')
                    }
                  </Button>

                  {/* Complete Lesson Button */}
                  {lessonAttempt?.status !== 'COMPLETED' && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<Iconify icon="solar:check-circle-bold" />}
                      onClick={handleCompleteLesson}
                      fullWidth
                      sx={{ mt: 1 }}
                    >
                      {t('complete_lesson')}
                    </Button>
                  )}

                  {/* Test Button - Show only if lesson is completed */}
                  {lessonAttempt?.status === 'COMPLETED' && (
                    <Button
                      variant="outlined"
                      color="primary"
                      startIcon={<Iconify icon="solar:quiz-bold" />}
                      onClick={() => navigate(`/dashboard/test/${courseId}/${lessonId}`)}
                      fullWidth
                      sx={{ mt: 1 }}
                    >
                      {t('take_test')}
                    </Button>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Course Progress */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  {t('course_progress')}
                </Typography>
                <Stack spacing={1}>
                  {lessons.map((l, index) => (
                    <Stack
                      key={l.id}
                      direction="row"
                      alignItems="center"
                      spacing={1}
                      sx={{
                        p: 1,
                        borderRadius: 1,
                        bgcolor: l.id === lesson.id ? 'primary.50' : 'transparent'
                      }}
                    >
                      <Box
                        sx={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          bgcolor: (() => {
                            if (index < currentIndex) return 'success.main';
                            if (l.id === lesson.id) return 'primary.main';
                            return 'grey.300';
                          })(),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: '12px'
                        }}
                      >
                        {index < currentIndex ? '✓' : index + 1}
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          flex: 1,
                          fontWeight: l.id === lesson.id ? 600 : 400
                        }}
                      >
                        {l.title}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* Media Dialog */}
      {renderMediaDialog()}
    </Container>
  );
}
