import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

import { useTranslate } from 'src/locales';
import { courseApi } from 'src/api/course.api';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function MyCoursesView() {
  const { t } = useTranslate();
  const navigate = useNavigate();

  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load enrolled courses from API
  useEffect(() => {
    const loadEnrolledCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🔍 Frontend My Courses - Loading enrolled courses...');
        const courses = await courseApi.getUserEnrolledCourses();
        console.log('🔍 Frontend My Courses - Received courses:', courses.length);
        console.log('🔍 Frontend My Courses - Course titles:', courses.map(c => c.title));
        console.log('🔍 Frontend My Courses - Course progress details:', courses.map(c => ({
          title: c.title,
          progress: c.progress,
          completedLessons: c.completedLessons,
          totalLessons: c.totalLessons
        })));
        setEnrolledCourses(courses);
      } catch (err: any) {
        console.error('Failed to load enrolled courses:', err);
        setError(err.message || 'Failed to load courses');
      } finally {
        setLoading(false);
      }
    };

    loadEnrolledCourses();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'primary';
      case 'Not Started':
        return 'default';
      case 'No Lessons':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'success';
    if (progress >= 50) return 'primary';
    return 'warning';
  };

  const handleCourseClick = (courseId: string) => {
    navigate(`/dashboard/learning/${courseId}`);
  };

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 5 }}>
          <Typography variant="h4">{t('my_courses')}</Typography>
          <Button variant="contained" startIcon={<Iconify icon="solar:book-2-bold" />}>
            {t('browse_courses')}
          </Button>
        </Stack>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl">
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 5 }}>
          <Typography variant="h4">{t('my_courses')}</Typography>
          <Button variant="contained" startIcon={<Iconify icon="solar:book-2-bold" />}>
            {t('browse_courses')}
          </Button>
        </Stack>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 5 }}>
        <Typography variant="h4">{t('my_courses')}</Typography>
        <Button variant="contained" startIcon={<Iconify icon="solar:book-2-bold" />}>
          {t('browse_courses')}
        </Button>
      </Stack>

      {enrolledCourses.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Iconify icon="solar:bookmark-circle-bold" width={80} sx={{ color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {t('no_courses_enrolled')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {t('no_courses_enrolled_description')}
            </Typography>
            <Button variant="contained" startIcon={<Iconify icon="solar:book-2-bold" />}>
              {t('browse_courses')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {enrolledCourses.map((course) => (
            <Grid item xs={12} md={6} lg={4} key={course.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{
                    height: 200,
                    backgroundImage: course.thumbnail ? `url(${course.thumbnail})` : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative',
                  }}
                >
                  <Chip
                    label={course.category}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 16,
                      left: 16,
                      bgcolor: 'rgba(0,0,0,0.7)',
                      color: 'white',
                    }}
                  />
                  <Chip
                    label={course.status}
                    size="small"
                    color={getStatusColor(course.status)}
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                    }}
                  />
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {course.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {course.description}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Iconify icon="solar:user-bold" width={16} />
                    <Typography variant="body2" color="text.secondary">
                      {course.instructor}
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Iconify icon="solar:clock-circle-bold" width={16} />
                    <Typography variant="body2" color="text.secondary">
                      {course.duration}
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Iconify icon="solar:document-text-bold" width={16} />
                    <Typography variant="body2" color="text.secondary">
                      {course.completedLessons}/{course.totalLessons} {t('lessons')}
                    </Typography>
                  </Stack>

                  <Box sx={{ mb: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {t('progress')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {Math.round(course.progress)}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={course.progress}
                      color={getProgressColor(course.progress)}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Iconify icon="solar:clock-circle-bold" width={16} />
                    <Typography variant="body2" color="text.secondary">
                      {t('last_accessed')}: {course.lastAccessed}
                    </Typography>
                  </Stack>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  {(() => {
                    if (course.status === 'Completed') {
                      return (
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Iconify icon="solar:eye-bold" />}
                          onClick={() => handleCourseClick(course.id)}
                        >
                          {t('view_certificate')}
                        </Button>
                      );
                    }
                    if (course.status === 'No Lessons') {
                      return (
                        <Button
                          fullWidth
                          variant="outlined"
                          startIcon={<Iconify icon="solar:info-circle-bold" />}
                          disabled
                        >
                          {t('no_lessons_available')}
                        </Button>
                      );
                    }
                    if (course.status === 'Not Started') {
                      return (
                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<Iconify icon="solar:play-circle-bold" />}
                          onClick={() => handleCourseClick(course.id)}
                        >
                          {t('start_lesson')}
                        </Button>
                      );
                    }
                    return (
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<Iconify icon="solar:play-circle-bold" />}
                        onClick={() => handleCourseClick(course.id)}
                      >
                        {t('continue_lesson')}
                      </Button>
                    );
                  })()}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}