import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Card,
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
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  VideoFile as VideoIcon,
  AudioFile as AudioIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Description as DocumentIcon,
  School as SchoolIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Publish as PublishedIcon,
  Unpublished as UnpublishedIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { lessonApi, Lesson, CreateLessonRequest, LessonFilters, MediaFile } from '../api/lesson.api';
import { courseApi, Course } from '../api/course.api';
import { uploadApi } from '../api/upload.api';
import { CreateLessonDialog, ViewLessonDialog, EditLessonDialog } from '../components/lesson-dialogs';

const LessonManagement: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [viewingLesson, setViewingLesson] = useState<Lesson | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedMediaFiles, setSelectedMediaFiles] = useState<File[]>([]);
  const [mediaPreview, setMediaPreview] = useState<{ file: File; url: string }[]>([]);
  const [selectedThumbnail, setSelectedThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar(); // Upload progress tracking

  // Use ref to store media files immediately
  const mediaFilesRef = useRef<MediaFile[]>([]);

  // Track removed media files for edit mode
  const [removedMediaFiles, setRemovedMediaFiles] = useState<MediaFile[]>([]);

  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    content: '',
    courseId: '',
    duration: 0,
    order: 1,
    objectives: [] as string[],
    resources: [] as { title: string; url: string; type: 'PDF' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' | 'LINK' }[],
    mediaFiles: [] as MediaFile[],
  });

  const [objectiveInput, setObjectiveInput] = useState('');
  const [resourceInput, setResourceInput] = useState({ title: '', url: '', type: 'LINK' as const });

  const loadLessons = useCallback(async () => {
    try {
      setLoading(true);

      // Debug authentication
      const token = sessionStorage.getItem('accessToken');
      console.log('🔍 Load Lessons - Token check:', token ? 'Present' : 'Missing');

      const filters: LessonFilters = {};
      if (courseFilter) filters.courseId = courseFilter;
      if (statusFilter) filters.isPublished = statusFilter === 'published';

      const lessonsData = await lessonApi.getLessons(filters);
      console.log('🔍 API Response - Lessons Data:', lessonsData);
      console.log('🔍 First lesson mediaFiles:', lessonsData[0]?.mediaFiles);

      // Sort lessons chronologically (oldest first)
      const sortedLessons = lessonsData.sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      setLessons(sortedLessons);
    } catch (err: any) {
      setError(err.message);
      enqueueSnackbar('Failed to load lessons', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [courseFilter, statusFilter, enqueueSnackbar]);

  const loadCourses = async () => {
    try {
      const coursesData = await courseApi.getCourses();
      setCourses(coursesData);
    } catch (err: any) {
      console.error('Failed to load courses:', err);
    }
  };

  // Load lessons and courses
  useEffect(() => {
    loadLessons();
    loadCourses();
  }, [loadLessons]);

  // Handle lesson creation
  const handleCreateLesson = async () => {
    if (!newLesson.title || !newLesson.description || !newLesson.content || !newLesson.courseId) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsCreating(true);
      setError(null);

      // Get the current state to ensure we have the latest mediaFiles
      const currentLessonState = { ...newLesson };
      console.log('🔍 Current lesson state at creation time:', currentLessonState);
      console.log('🔍 Current mediaFiles at creation time:', currentLessonState.mediaFiles);
      console.log('🔍 MediaFilesRef at creation time:', mediaFilesRef.current);

      const lessonData: CreateLessonRequest = {
        ...currentLessonState,
        thumbnail: selectedThumbnail || undefined,
        mediaFiles: selectedMediaFiles, // Regular files
        preUploadedMediaFiles: mediaFilesRef.current, // Use ref for immediate access
      };

      console.log('🔍 Lesson data being sent:', JSON.stringify(lessonData, null, 2));
      console.log('🔍 Pre-uploaded media files:', currentLessonState.mediaFiles);
      console.log('🔍 Pre-uploaded media files count:', currentLessonState.mediaFiles?.length || 0);
      console.log('🔍 Regular media files count:', selectedMediaFiles.length);

      const result = await lessonApi.createLesson(lessonData);
      console.log('🔍 Lesson creation result:', result);

      setSuccess('Lesson created successfully');
      setShowCreateForm(false);
      setNewLesson({
        title: '',
        description: '',
        content: '',
        courseId: '',
        duration: 0,
        order: 1,
        objectives: [],
        resources: [],
        mediaFiles: [],
      });
      mediaFilesRef.current = []; // Reset ref
      setSelectedMediaFiles([]);
      setMediaPreview([]);
      setObjectiveInput('');
      setResourceInput({ title: '', url: '', type: 'LINK' });
      await loadLessons();
      enqueueSnackbar('Lesson created successfully', { variant: 'success' });
    } catch (err: any) {
      console.error('Lesson creation error:', err);
      setError(err.message);
      enqueueSnackbar('Failed to create lesson', { variant: 'error' });
    } finally {
      setIsCreating(false);
    }
  };

  // Handle lesson deletion
  const handleDeleteLesson = async (lessonId: string) => {
    try {
      setIsDeleting(lessonId);
      await lessonApi.deleteLesson(lessonId);
      await loadLessons();
      enqueueSnackbar('Lesson deleted successfully', { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar('Failed to delete lesson', { variant: 'error' });
    } finally {
      setIsDeleting(null);
    }
  };

  // Handle lesson status toggle
  const handleToggleLessonStatus = async (lessonId: string, isPublished: boolean) => {
    try {
      await lessonApi.updateLesson(lessonId, { isPublished: !isPublished });
      await loadLessons();
      enqueueSnackbar(`Lesson ${!isPublished ? 'published' : 'unpublished'} successfully`, { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar('Failed to update lesson status', { variant: 'error' });
    }
  };

  // Handle view lesson
  const handleViewLesson = (lesson: Lesson) => {
    setViewingLesson(lesson);
    setShowViewDialog(true);
  };

  // Handle edit lesson
  const handleEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setNewLesson({
      title: lesson.title,
      description: lesson.description,
      content: lesson.content,
      courseId: lesson.courseId,
      duration: lesson.duration,
      order: lesson.order,
      objectives: lesson.objectives,
      resources: lesson.resources,
      mediaFiles: lesson.mediaFiles,
    });
    setSelectedMediaFiles([]);
    setMediaPreview([]);
    setObjectiveInput('');
    setResourceInput({ title: '', url: '', type: 'LINK' });
    setRemovedMediaFiles([]); // Reset removed files tracking
    setShowEditForm(true);
  };

  // Handle update lesson
  const handleUpdateLesson = async () => {
    if (!editingLesson) return;

    if (!newLesson.title || !newLesson.description || !newLesson.content || !newLesson.courseId) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setIsUpdating(true);
      setError(null);

      console.log('🔍 ========== UPDATE LESSON DEBUG ==========');
      console.log('🔍 Current newLesson.duration:', newLesson.duration);
      console.log('🔍 Current newLesson.order:', newLesson.order);
      console.log('🔍 Current newLesson.mediaFiles:', newLesson.mediaFiles);
      console.log('🔍 Current newLesson.mediaFiles length:', newLesson.mediaFiles?.length || 0);
      console.log('🔍 Selected media files (new uploads):', selectedMediaFiles);
      console.log('🔍 Selected media files length:', selectedMediaFiles.length);
      console.log('🔍 Removed media files:', removedMediaFiles);
      console.log('🔍 Removed media files count:', removedMediaFiles.length);
      console.log('🔍 Remaining media files count:', newLesson.mediaFiles?.length || 0);
      console.log('🔍 ==========================================');

      const lessonData = {
        ...newLesson,
        mediaFiles: selectedMediaFiles, // New files being uploaded
        preUploadedMediaFiles: newLesson.mediaFiles || [], // Remaining files (after removals) - ensure array
        removedMediaFiles, // Files that were removed
      };

      console.log('🔍 Update lesson data being sent:', JSON.stringify(lessonData, null, 2));

      await lessonApi.updateLesson(editingLesson.id, lessonData);

      setSuccess('Lesson updated successfully');
      setShowEditForm(false);
      setEditingLesson(null);
      setNewLesson({
        title: '',
        description: '',
        content: '',
        courseId: '',
        duration: 0,
        order: 1,
        objectives: [],
        resources: [],
        mediaFiles: [],
      });
      setSelectedMediaFiles([]);
      setMediaPreview([]);
      setObjectiveInput('');
      setResourceInput({ title: '', url: '', type: 'LINK' });
      await loadLessons();
      enqueueSnackbar('Lesson updated successfully', { variant: 'success' });
    } catch (err: any) {
      console.error('Lesson update error:', err);
      setError(err.message);
      enqueueSnackbar('Failed to update lesson', { variant: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle thumbnail selection
  const handleThumbnailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedThumbnail(file);
      const url = URL.createObjectURL(file);
      setThumbnailPreview(url);
    }
  };

  // Handle automatic video upload
  const handleVideoUpload = async (file: File) => {
    try {
      console.log('🚀 Starting video upload for:', file.name);

      // Set upload progress state
      setIsUploadingMedia(true);
      setUploadingFileName(file.name);
      enqueueSnackbar(`Uploading ${file.name}...`, { variant: 'info' });

      // Upload video to Google Cloud Storage
      const result = await uploadApi.uploadVideos([file]);

      console.log('🔍 Upload result:', result);

      if (result.success && result.data.urls.length > 0) {
        console.log('✅ Video uploaded successfully to Google Cloud Storage');

        // Add the uploaded file to media files immediately
        const newMediaFile: MediaFile = {
          id: `media_${Date.now()}`,
          title: file.name,
          url: result.data.urls[0],
          type: 'VIDEO',
          size: file.size,
          order: (newLesson.mediaFiles?.length || 0),
        };

        console.log('🔍 Adding media file to lesson:', newMediaFile);
        console.log('🔍 Current lesson mediaFiles before:', newLesson.mediaFiles);

        // Update ref immediately
        mediaFilesRef.current = [...(mediaFilesRef.current || []), newMediaFile];
        console.log('🔍 Updated mediaFilesRef:', mediaFilesRef.current);

        setNewLesson(prev => {
          const updated = {
            ...prev,
            mediaFiles: [...(prev.mediaFiles || []), newMediaFile]
          };
          console.log('🔍 Updated lesson mediaFiles after:', updated.mediaFiles);
          return updated;
        });

        enqueueSnackbar(`${file.name} uploaded successfully`, { variant: 'success' });
      } else {
        console.error('❌ Upload failed - Success:', result.success, 'URLs:', result.data.urls);
        throw new Error(result.message || 'Upload failed - no video URLs returned');
      }
    } catch (uploadError) {
      console.error('Video upload failed:', uploadError);
      enqueueSnackbar(`Failed to upload ${file.name}: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}`, { variant: 'error' });
    } finally {
      // Clear upload progress state
      setIsUploadingMedia(false);
      setUploadingFileName(null);
    }
  };

  // Handle media file selection
  const handleMediaFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    // Separate video files from other files
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    const otherFiles = files.filter(file => !file.type.startsWith('video/'));

    // Add non-video files to selected files
    if (otherFiles.length > 0) {
      setSelectedMediaFiles(prev => [...prev, ...otherFiles]);

      // Create preview URLs for non-video files
      const newPreviews = otherFiles.map(file => ({
        file,
        url: URL.createObjectURL(file)
      }));
      setMediaPreview(prev => [...prev, ...newPreviews]);
    }

    // Automatically upload video files
    videoFiles.forEach(file => {
      handleVideoUpload(file);
    });
  };

  // Remove media file
  const removeMediaFile = (index: number) => {
    setSelectedMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaPreview(prev => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  // Add objective
  const addObjective = () => {
    if (objectiveInput.trim()) {
      setNewLesson(prev => ({
        ...prev,
        objectives: [...prev.objectives, objectiveInput.trim()]
      }));
      setObjectiveInput('');
    }
  };

  // Remove objective
  const removeObjective = (index: number) => {
    setNewLesson(prev => ({
      ...prev,
      objectives: prev.objectives.filter((_, i) => i !== index)
    }));
  };

  // Add resource
  const addResource = () => {
    if (resourceInput.title.trim() && resourceInput.url.trim()) {
      setNewLesson(prev => ({
        ...prev,
        resources: [...prev.resources, { ...resourceInput }]
      }));
      setResourceInput({ title: '', url: '', type: 'LINK' });
    }
  };

  // Remove resource
  const removeResource = (index: number) => {
    setNewLesson(prev => ({
      ...prev,
      resources: prev.resources.filter((_, i) => i !== index)
    }));
  };

  // Filter lessons
  const filteredLessons = lessons.filter(lesson => {
    const matchesSearch = lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lesson.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = !courseFilter || lesson.courseId === courseFilter;
    const matchesStatus = !statusFilter ||
      (statusFilter === 'published' && lesson.isPublished) ||
      (statusFilter === 'draft' && !lesson.isPublished);

    return matchesSearch && matchesCourse && matchesStatus;
  });


  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };


  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Lesson Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowCreateForm(true)}
        >
          Create Lesson
        </Button>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search lessons"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Course</InputLabel>
              <Select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                label="Course"
              >
                <MenuItem value="">All Courses</MenuItem>
                {courses.map((course) => (
                  <MenuItem key={course.id} value={course.id}>
                    {course.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status"
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="published">Published</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterIcon />}
              onClick={loadLessons}
            >
              Apply Filters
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

      {/* Lessons Grid */}
      <Grid container spacing={3}>
        {filteredLessons.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No lessons found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {searchTerm || courseFilter || statusFilter
                  ? 'Try adjusting your filters'
                  : 'Create your first lesson to get started'
                }
              </Typography>
              {!searchTerm && !courseFilter && !statusFilter && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowCreateForm(true)}
                >
                  Create Lesson
                </Button>
              )}
            </Paper>
          </Grid>
        ) : (
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {filteredLessons.map((lesson, index) => {
                const course = courses.find(c => c.id === lesson.courseId);

                // Debug logging
                console.log('🔍 Lesson:', lesson.title);
                console.log('🔍 Full lesson object:', lesson);
                console.log('🔍 Media Files:', lesson.mediaFiles);
                console.log('🔍 Media Files type:', typeof lesson.mediaFiles);
                console.log('🔍 Media Files length:', lesson.mediaFiles?.length || 0);
                console.log('🔍 Video count:', lesson.mediaFiles?.filter(f => f.type === 'VIDEO').length || 0);
                console.log('🔍 Image count:', lesson.mediaFiles?.filter(f => f.type === 'IMAGE').length || 0);

                return (
                  <Card
                    key={lesson.id}
                    sx={{
                      display: 'flex',
                      flexDirection: { xs: 'column', md: 'row' },
                      overflow: 'hidden',
                      borderRadius: 3,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                        transform: 'translateY(-2px)',
                      }
                    }}
                  >
                    {/* Queue Number with Media Indicators */}
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: { xs: '100%', md: 80 },
                        height: { xs: 60, md: 'auto' },
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        position: 'relative',
                        py: 1,
                      }}
                    >
                      <Typography
                        variant="h4"
                        fontWeight="bold"
                        sx={{
                          fontSize: { xs: '1.5rem', md: '2rem' },
                          textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                        }}
                      >
                        {lesson.order}
                      </Typography>

                      {/* Media Type Indicators */}
                      {lesson.mediaFiles.length > 0 && (
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                          {lesson.mediaFiles.filter(f => f.type === 'VIDEO').length > 0 && (
                            <VideoIcon sx={{ fontSize: 14, opacity: 0.9 }} />
                          )}
                          {lesson.mediaFiles.filter(f => f.type === 'IMAGE').length > 0 && (
                            <ImageIcon sx={{ fontSize: 14, opacity: 0.9 }} />
                          )}
                          {lesson.mediaFiles.filter(f => f.type !== 'VIDEO' && f.type !== 'IMAGE').length > 0 && (
                            <DocumentIcon sx={{ fontSize: 14, opacity: 0.9 }} />
                          )}
                        </Box>
                      )}

                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: lesson.isPublished ? '#4caf50' : '#ff9800',
                          boxShadow: '0 0 10px rgba(0,0,0,0.3)',
                        }}
                      />
                    </Box>

                    {/* Thumbnail/Video Preview */}
                    <Box
                      sx={{
                        width: { xs: '100%', md: 200 },
                        height: { xs: 200, md: 160 },
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      {(() => {
                        // Check if there are video files

                        if (lesson.thumbnail) {
                          // Show thumbnail image
                          return (
                            <Box
                              sx={{
                                width: '100%',
                                height: '100%',
                                backgroundImage: `url(${lesson.thumbnail})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                position: 'relative',
                                borderRadius: '8px',
                                '&::after': {
                                  content: '""',
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  background: 'linear-gradient(45deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 100%)',
                                  borderRadius: '8px',
                                }
                              }}
                            />
                          );
                        }
                        // Show default placeholder
                        return (
                          <Box
                            sx={{
                              width: '100%',
                              height: '100%',
                              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '8px',
                            }}
                          >
                            <Typography variant="h6" color="text.secondary">
                              No Thumbnail
                            </Typography>
                          </Box>
                        );
                      })()}

                      {/* Duration Badge */}
                      <Chip
                        label={formatDuration(lesson.duration)}
                        size="small"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 8,
                          backgroundColor: 'rgba(0,0,0,0.7)',
                          color: 'white',
                          fontWeight: 'bold',
                        }}
                      />
                    </Box>

                    {/* Content */}
                    <Box sx={{ flex: 1, p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 600,
                              mb: 1,
                              color: 'text.primary',
                              lineHeight: 1.3,
                            }}
                          >
                            {lesson.title}
                          </Typography>
                          {/* Enhanced Course Information with Media Icons */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <SchoolIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  color: 'primary.main',
                                  backgroundColor: 'primary.50',
                                  px: 1.5,
                                  py: 0.5,
                                  borderRadius: 1,
                                  border: '1px solid',
                                  borderColor: 'primary.200'
                                }}
                              >
                                {course?.title || 'Unknown Course'}
                              </Typography>
                            </Box>

                            {/* Media Type Icons */}
                            {lesson.mediaFiles && lesson.mediaFiles.length > 0 && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {lesson.mediaFiles.some(file => file.type === 'VIDEO') && (
                                  <VideoIcon
                                    sx={{
                                      fontSize: 16,
                                      color: 'primary.main',
                                      opacity: 0.8
                                    }}
                                    titleAccess="Contains video content"
                                  />
                                )}
                                {lesson.mediaFiles.some(file => file.type === 'IMAGE') && (
                                  <ImageIcon
                                    sx={{
                                      fontSize: 16,
                                      color: 'primary.main',
                                      opacity: 0.8
                                    }}
                                    titleAccess="Contains image content"
                                  />
                                )}
                                {lesson.mediaFiles.some(file => file.type === 'AUDIO') && (
                                  <AudioIcon
                                    sx={{
                                      fontSize: 16,
                                      color: 'primary.main',
                                      opacity: 0.8
                                    }}
                                    titleAccess="Contains audio content"
                                  />
                                )}
                                {lesson.mediaFiles.some(file => file.type === 'PDF') && (
                                  <PdfIcon
                                    sx={{
                                      fontSize: 16,
                                      color: 'primary.main',
                                      opacity: 0.8
                                    }}
                                    titleAccess="Contains PDF content"
                                  />
                                )}
                              </Box>
                            )}
                          </Box>
                        </Box>
                        <Chip
                          label={lesson.isPublished ? 'Published' : 'Draft'}
                          color={lesson.isPublished ? 'success' : 'warning'}
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mb: 2,
                          lineHeight: 1.5,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {lesson.description}
                      </Typography>


                      {/* Actions */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ViewIcon />}
                            onClick={() => handleViewLesson(lesson)}
                            sx={{ borderRadius: 2 }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditIcon />}
                            onClick={() => handleEditLesson(lesson)}
                            sx={{ borderRadius: 2 }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant={lesson.isPublished ? 'outlined' : 'contained'}
                            color={lesson.isPublished ? 'warning' : 'success'}
                            startIcon={lesson.isPublished ? <UnpublishedIcon /> : <PublishedIcon />}
                            onClick={() => handleToggleLessonStatus(lesson.id, lesson.isPublished)}
                            sx={{ borderRadius: 2 }}
                          >
                            {lesson.isPublished ? 'Unpublish' : 'Publish'}
                          </Button>
                        </Box>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteLesson(lesson.id)}
                          disabled={isDeleting === lesson.id}
                          sx={{
                            '&:hover': {
                              backgroundColor: 'error.light',
                              color: 'white'
                            }
                          }}
                        >
                          {isDeleting === lesson.id ? <CircularProgress size={16} /> : <DeleteIcon />}
                        </IconButton>
                      </Box>
                    </Box>
                  </Card>
                );
              })}
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Create Lesson Dialog */}
      <CreateLessonDialog
        open={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSubmit={handleCreateLesson}
        newLesson={newLesson}
        setNewLesson={setNewLesson}
        courses={courses}
        selectedMediaFiles={selectedMediaFiles}
        mediaPreview={mediaPreview}
        onMediaFileChange={handleMediaFileChange}
        removeMediaFile={removeMediaFile}
        selectedThumbnail={selectedThumbnail}
        thumbnailPreview={thumbnailPreview}
        onThumbnailChange={handleThumbnailChange}
        objectiveInput={objectiveInput}
        setObjectiveInput={setObjectiveInput}
        addObjective={addObjective}
        removeObjective={removeObjective}
        resourceInput={resourceInput}
        setResourceInput={setResourceInput}
        addResource={addResource}
        removeResource={removeResource}
        isCreating={isCreating}
        isUploadingMedia={isUploadingMedia}
        uploadingFileName={uploadingFileName}
      />

      {/* View Lesson Dialog */}
      <ViewLessonDialog
        open={showViewDialog}
        onClose={() => setShowViewDialog(false)}
        lesson={viewingLesson}
        courses={courses}
      />

      {/* Edit Lesson Dialog */}
      <EditLessonDialog
        open={showEditForm}
        onClose={() => setShowEditForm(false)}
        onSubmit={handleUpdateLesson}
        newLesson={newLesson}
        setNewLesson={setNewLesson}
        courses={courses}
        selectedMediaFiles={selectedMediaFiles}
        mediaPreview={mediaPreview}
        onMediaFileChange={handleMediaFileChange}
        removeMediaFile={removeMediaFile}
        objectiveInput={objectiveInput}
        setObjectiveInput={setObjectiveInput}
        addObjective={addObjective}
        removeObjective={removeObjective}
        resourceInput={resourceInput}
        setResourceInput={setResourceInput}
        addResource={addResource}
        removeResource={removeResource}
        isUpdating={isUpdating}
        removedMediaFiles={removedMediaFiles}
        setRemovedMediaFiles={setRemovedMediaFiles}
        isUploadingMedia={isUploadingMedia}
        uploadingFileName={uploadingFileName}
      />

    </Box>
  );
};

export default LessonManagement;