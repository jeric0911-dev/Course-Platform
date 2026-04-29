import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Upload as UploadIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { useTranslate } from 'src/locales';
import { courseApi, Course, CreateCourseRequest } from '../api/course.api';

const CourseManagement: React.FC = () => {
  const { t } = useTranslate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
  const [tagInput, setTagInput] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    instructor: '',
    category: '',
    level: 'BEGINNER' as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED',
    duration: 0,
    tags: [] as string[],
    prerequisites: [] as string[],
    learningObjectives: [] as string[],
  });

  const categories = [
    'Programming',
    'Design',
    'Business',
    'Marketing',
    'Data Science',
    'Web Development',
    'Mobile Development',
    'DevOps',
    'Cloud Computing',
    'Cybersecurity',
  ];

  const levels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

  // Load courses from API
  const loadCourses = useCallback(async () => {
    try {
      setLoading(true);
      const coursesData = await courseApi.getCourses();
      console.log('Loaded courses:', coursesData);
      coursesData.forEach(course => {
        console.log(`Course: ${course.title}, Thumbnail: ${course.thumbnail}`);
      });

      // Sort courses chronologically (oldest first)
      const sortedCourses = coursesData.sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      setCourses(sortedCourses);
    } catch (err: any) {
      setError(err.message);
      enqueueSnackbar('Failed to load courses', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  // Handle image selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle course creation
  const handleCreateCourse = async () => {
    if (!newCourse.title || !newCourse.description || !newCourse.instructor) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsCreating(true);
      setError(null);

      const courseData: CreateCourseRequest = {
        ...newCourse,
        thumbnail: selectedImage || undefined,
      };

      const createdCourse = await courseApi.createCourse(courseData);
      console.log('Course created successfully:', createdCourse);
      console.log('Created course thumbnail:', createdCourse.thumbnail);

      setSuccess('Course created successfully');
      setShowCreateForm(false);
      setNewCourse({
        title: '',
        description: '',
        instructor: '',
        category: '',
        level: 'BEGINNER',
        duration: 0,
        tags: [],
        prerequisites: [],
        learningObjectives: [],
      });
      setSelectedImage(null);
      setImagePreview(null);
      setTagInput('');
      await loadCourses();
      enqueueSnackbar('Course created successfully', { variant: 'success' });
    } catch (err: any) {
      console.error('Course creation error:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);

      const errorMessage = err.response?.data?.message || err.message || 'Failed to create course';
      setError(errorMessage);
      enqueueSnackbar(errorMessage, { variant: 'error' });
    } finally {
      setIsCreating(false);
    }
  };

  // Handle course deletion
  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      setIsDeleting(courseId);
      await courseApi.deleteCourse(courseId);
      await loadCourses();
      enqueueSnackbar('Course deleted successfully', { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar('Failed to delete course', { variant: 'error' });
    } finally {
      setIsDeleting(null);
    }
  };

  // Handle course status toggle
  const handleToggleCourseStatus = async (courseId: string, isPublished: boolean) => {
    try {
      await courseApi.updateCourse(courseId, { isPublished: !isPublished });
      await loadCourses();
      enqueueSnackbar(`Course ${!isPublished ? 'published' : 'unpublished'} successfully`, { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar('Failed to update course status', { variant: 'error' });
    }
  };

  // Handle view course
  const handleViewCourse = (course: Course) => {
    setViewingCourse(course);
    setShowViewDialog(true);
  };

  // Handle edit course
  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setNewCourse({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      category: course.category,
      level: course.level as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED',
      duration: course.duration,
      tags: course.tags,
      prerequisites: course.prerequisites,
      learningObjectives: course.learningObjectives,
    });
    setSelectedImage(null);
    setImagePreview(course.thumbnail || null);
    setTagInput('');
    setShowEditForm(true);
  };

  // Handle update course
  const handleUpdateCourse = async () => {
    if (!editingCourse) return;

    if (!newCourse.title || !newCourse.description || !newCourse.instructor) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsUpdating(true);
      setError(null);

      const courseData: CreateCourseRequest = {
        ...newCourse,
        thumbnail: selectedImage || undefined,
      };

      await courseApi.updateCourse(editingCourse.id, courseData);

      setSuccess('Course updated successfully');
      setShowEditForm(false);
      setEditingCourse(null);
      setNewCourse({
        title: '',
        description: '',
        instructor: '',
        category: '',
        level: 'BEGINNER',
        duration: 0,
        tags: [],
        prerequisites: [],
        learningObjectives: [],
      });
      setSelectedImage(null);
      setImagePreview(null);
      setTagInput('');
      await loadCourses();
      enqueueSnackbar('Course updated successfully', { variant: 'success' });
    } catch (err: any) {
      console.error('Course update error:', err);
      setError(err.message);
      enqueueSnackbar('Failed to update course', { variant: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle image change for both create and edit
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle adding tags
  const handleAddTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !newCourse.tags.includes(trimmedTag)) {
      setNewCourse({ ...newCourse, tags: [...newCourse.tags, trimmedTag] });
    }
  };

  // Handle tag input key press
  const handleTagInputKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
      setTagInput('');
    }
  };

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || course.category === categoryFilter;
    const matchesLevel = !levelFilter || course.level === levelFilter;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'BEGINNER': return 'success';
      case 'INTERMEDIATE': return 'warning';
      case 'ADVANCED': return 'error';
      default: return 'default';
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {t('course_management')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowCreateForm(true)}
        >
          {t('create_course')}
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label={t('search_courses')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('search_courses_placeholder')}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('category')}</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label={t('category')}
              >
                <MenuItem value="">{t('all_categories')}</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>{t('level')}</InputLabel>
              <Select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                label={t('level')}
              >
                <MenuItem value="">{t('all_levels')}</MenuItem>
                {levels.map((level) => (
                  <MenuItem key={level} value={level}>
                    {level}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
                setLevelFilter('');
              }}
            >
              {t('clear_filters')}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Error/Success Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Courses Grid */}
      <Grid container spacing={3}>
        {filteredCourses.map((course) => (
          <Grid item xs={12} sm={6} md={4} key={course.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {course.thumbnail ? (
                <Box sx={{ position: 'relative', height: 200 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={course.thumbnail}
                    alt={course.title}
                    sx={{ objectFit: 'cover' }}
                    onError={(e) => {
                      console.error('Image load error for course:', course.title, 'URL:', course.thumbnail);
                      console.error('Image error event:', e);
                      // Hide the image and show placeholder
                      e.currentTarget.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully for course:', course.title, 'URL:', course.thumbnail);
                    }}
                  />
                  {/* Fallback placeholder that shows if image fails to load */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'grey.100',
                      flexDirection: 'column',
                      zIndex: -1,
                    }}
                  >
                    <SchoolIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {t('image_not_available')}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    height: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'grey.100',
                    flexDirection: 'column',
                  }}
                >
                  <SchoolIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('no_image')}
                  </Typography>
                </Box>
              )}

              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Typography variant="h6" component="h2" sx={{ flexGrow: 1, mr: 1 }}>
                    {course.title}
                  </Typography>
                  <Chip
                    label={course.level}
                    color={getLevelColor(course.level) as any}
                    size="small"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1 }}>
                  {course.description.length > 100
                    ? `${course.description.substring(0, 100)}...`
                    : course.description
                  }
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {course.category}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatDuration(course.duration)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  {(() => {
                    // Ensure tags is always an array
                    const tagsArray = Array.isArray(course.tags) ? course.tags : [];
                    return (
                      <>
                        {tagsArray.slice(0, 3).map((tag, index) => (
                          <Chip key={index} label={tag} size="small" variant="outlined" />
                        ))}
                        {tagsArray.length > 3 && (
                          <Chip label={`+${tagsArray.length - 3}`} size="small" variant="outlined" />
                        )}
                      </>
                    );
                  })()}
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      size="small"
                      color="primary"
                      title="View Course"
                      onClick={() => handleViewCourse(course)}
                    >
                      <ViewIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="secondary"
                      title="Edit Course"
                      onClick={() => handleEditCourse(course)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      title="Delete Course"
                      onClick={() => handleDeleteCourse(course.id)}
                      disabled={isDeleting === course.id}
                    >
                      {isDeleting === course.id ? <CircularProgress size={16} /> : <DeleteIcon />}
                    </IconButton>
                  </Box>
                  <Chip
                    label={course.isPublished ? t('published') : t('draft')}
                    color={course.isPublished ? 'success' : 'default'}
                    size="small"
                    onClick={() => handleToggleCourseStatus(course.id, course.isPublished)}
                    style={{ cursor: 'pointer' }}
                    title={`Click to ${course.isPublished ? 'unpublish' : 'publish'} course`}
                  />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Create Course Dialog */}
      <Dialog open={showCreateForm} onClose={() => setShowCreateForm(false)} maxWidth="md" fullWidth>
        <DialogTitle>{t('create_new_course')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('course_title')}
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('description')}
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                multiline
                rows={3}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label={t('instructor')}
                value={newCourse.instructor}
                onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('category')}</InputLabel>
                <Select
                  value={newCourse.category}
                  onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                  label={t('category')}
                >
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('level')}</InputLabel>
                <Select
                  value={newCourse.level}
                  onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value as any })}
                  label={t('level')}
                >
                  {levels.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label={t('duration_minutes')}
                type="number"
                value={newCourse.duration}
                onChange={(e) => setNewCourse({ ...newCourse, duration: parseInt(e.target.value, 10) || 0 })}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                {t('tags')}
              </Typography>
              <TextField
                fullWidth
                label={t('add_tags')}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyPress}
                onBlur={() => {
                  if (tagInput.trim()) {
                    handleAddTag(tagInput);
                    setTagInput('');
                  }
                }}
                placeholder={t('add_tags_placeholder')}
                helperText={t('add_tags_help')}
              />
              {newCourse.tags.length > 0 && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {newCourse.tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      size="small"
                      onDelete={() => {
                        const newTags = newCourse.tags.filter((_, i) => i !== index);
                        setNewCourse({ ...newCourse, tags: newTags });
                      }}
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                {t('course_thumbnail')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<UploadIcon />}
                >
                  {t('upload_image')}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageSelect}
                  />
                </Button>
                {imagePreview && (
                  <Box
                    component="img"
                    src={imagePreview}
                    alt="Preview"
                    sx={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 1 }}
                  />
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateForm(false)}>{t('cancel')}</Button>
          <Button
            onClick={handleCreateCourse}
            variant="contained"
            disabled={isCreating}
            startIcon={isCreating ? <CircularProgress size={20} /> : <AddIcon />}
          >
            {isCreating ? t('creating') : t('create_course')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Course Dialog */}
      <Dialog open={showViewDialog} onClose={() => setShowViewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{t('course_details')}</DialogTitle>
        <DialogContent>
          {viewingCourse && (
            <Box>
              {viewingCourse.thumbnail && (
                <Box sx={{ mb: 2, textAlign: 'center' }}>
                  <img
                    src={viewingCourse.thumbnail}
                    alt={viewingCourse.title}
                    style={{
                      maxWidth: '100%',
                      maxHeight: '300px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                    }}
                  />
                </Box>
              )}
              <Typography variant="h5" gutterBottom>
                {viewingCourse.title}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label={viewingCourse.level} color={getLevelColor(viewingCourse.level) as any} />
                <Chip label={viewingCourse.category} variant="outlined" />
                <Chip label={formatDuration(viewingCourse.duration)} variant="outlined" />
              </Box>
              <Typography variant="body1" paragraph>
                {viewingCourse.description}
              </Typography>
              <Typography variant="h6" gutterBottom>
                {t('instructor')}
              </Typography>
              <Typography variant="body2" paragraph>
                {viewingCourse.instructor}
              </Typography>
              {(() => {
                const tagsArray = Array.isArray(viewingCourse.tags) ? viewingCourse.tags : [];
                return tagsArray.length > 0 && (
                  <>
                    <Typography variant="h6" gutterBottom>
                      {t('tags')}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                      {tagsArray.map((tag, index) => (
                        <Chip key={index} label={tag} size="small" />
                      ))}
                    </Box>
                  </>
                );
              })()}
              {viewingCourse.prerequisites.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom>
                    {t('prerequisites')}
                  </Typography>
                  <ul>
                    {viewingCourse.prerequisites.map((prereq, index) => (
                      <li key={index}>
                        <Typography variant="body2">{prereq}</Typography>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {viewingCourse.learningObjectives.length > 0 && (
                <>
                  <Typography variant="h6" gutterBottom>
                    {t('learning_objectives')}
                  </Typography>
                  <ul>
                    {viewingCourse.learningObjectives.map((objective, index) => (
                      <li key={index}>
                        <Typography variant="body2">{objective}</Typography>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowViewDialog(false)}>{t('close')}</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Course Dialog */}
      <Dialog open={showEditForm} onClose={() => setShowEditForm(false)} maxWidth="md" fullWidth>
        <DialogTitle>{t('edit_course')}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('course_title')}
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label={t('description')}
                value={newCourse.description}
                onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                multiline
                rows={3}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('instructor')}
                value={newCourse.instructor}
                onChange={(e) => setNewCourse({ ...newCourse, instructor: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('category')}</InputLabel>
                <Select
                  value={newCourse.category}
                  onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                >
                  {categories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>{t('level')}</InputLabel>
                <Select
                  value={newCourse.level}
                  onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value as any })}
                >
                  {levels.map((level) => (
                    <MenuItem key={level} value={level}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label={t('duration_minutes')}
                type="number"
                value={newCourse.duration}
                onChange={(e) => setNewCourse({ ...newCourse, duration: parseInt(e.target.value, 10) || 0 })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                {t('tags')}
              </Typography>
              <TextField
                fullWidth
                label={t('add_tags')}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyPress}
                onBlur={() => {
                  if (tagInput.trim()) {
                    handleAddTag(tagInput);
                    setTagInput('');
                  }
                }}
                placeholder={t('add_tags_placeholder')}
                helperText={t('add_tags_help')}
              />
              {newCourse.tags.length > 0 && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                  {newCourse.tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      size="small"
                      onDelete={() => {
                        const newTags = newCourse.tags.filter((_, i) => i !== index);
                        setNewCourse({ ...newCourse, tags: newTags });
                      }}
                    />
                  ))}
                </Box>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                {t('course_thumbnail')}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="edit-image-upload"
                  type="file"
                  onChange={handleImageChange}
                />
                <label htmlFor="edit-image-upload">
                  <Button variant="outlined" component="span" startIcon={<UploadIcon />}>
                    {t('upload_image')}
                  </Button>
                </label>
                {imagePreview && (
                  <Box sx={{ position: 'relative', display: 'inline-block' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -8,
                        right: -8,
                        backgroundColor: 'error.main',
                        color: 'white',
                        '&:hover': { backgroundColor: 'error.dark' },
                      }}
                      onClick={() => {
                        setSelectedImage(null);
                        setImagePreview(null);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEditForm(false)}>{t('cancel')}</Button>
          <Button
            onClick={handleUpdateCourse}
            variant="contained"
            disabled={isUpdating}
            startIcon={isUpdating ? <CircularProgress size={20} /> : <EditIcon />}
          >
            {isUpdating ? t('updating') : t('update_course')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CourseManagement;