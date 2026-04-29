import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Box,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText,
  Avatar,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Upload as UploadIcon,
  VideoFile as VideoIcon,
  AudioFile as AudioIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Description as DocumentIcon,
} from '@mui/icons-material';
import { Lesson, MediaFile } from '../api/lesson.api';
import { Course } from '../api/course.api';

// Upload progress interface for media files

interface CreateLessonDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  newLesson: any;
  setNewLesson: (lesson: any) => void;
  courses: Course[];
  selectedMediaFiles: File[];
  mediaPreview: { file: File; url: string }[];
  onMediaFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeMediaFile: (index: number) => void;
  selectedThumbnail: File | null;
  thumbnailPreview: string | null;
  onThumbnailChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  objectiveInput: string;
  setObjectiveInput: (input: string) => void;
  addObjective: () => void;
  removeObjective: (index: number) => void;
  resourceInput: any;
  setResourceInput: (input: any) => void;
  addResource: () => void;
  removeResource: (index: number) => void;
  isCreating: boolean;
  isUploadingMedia: boolean;
  uploadingFileName: string | null;
}

export const CreateLessonDialog: React.FC<CreateLessonDialogProps> = ({
  open,
  onClose,
  onSubmit,
  newLesson,
  setNewLesson,
  courses,
  selectedMediaFiles,
  mediaPreview,
  onMediaFileChange,
  removeMediaFile,
  selectedThumbnail,
  thumbnailPreview,
  onThumbnailChange,
  objectiveInput,
  setObjectiveInput,
  addObjective,
  removeObjective,
  resourceInput,
  setResourceInput,
  addResource,
  removeResource,
  isCreating,
  isUploadingMedia,
  uploadingFileName,
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
    <DialogTitle>Create New Lesson</DialogTitle>
    <DialogContent>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Lesson Thumbnail (Cover Image)
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <input
              accept="image/*"
              style={{ display: 'none' }}
              id="thumbnail-upload"
              type="file"
              onChange={onThumbnailChange}
            />
            <Button
              variant="outlined"
              component="label"
              htmlFor="thumbnail-upload"
              startIcon={<UploadIcon />}
            >
              Upload Thumbnail
            </Button>
            {thumbnailPreview && (
              <Box sx={{ position: 'relative', display: 'inline-block' }}>
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  style={{
                    width: '100px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                  }}
                />
              </Box>
            )}
          </Box>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Lesson Title"
            value={newLesson.title}
            onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Description"
            value={newLesson.description}
            onChange={(e) => setNewLesson({ ...newLesson, description: e.target.value })}
            multiline
            rows={3}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Content"
            value={newLesson.content}
            onChange={(e) => setNewLesson({ ...newLesson, content: e.target.value })}
            multiline
            rows={4}
            required
            helperText="HTML or Markdown content for the lesson"
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth required>
            <InputLabel>Course</InputLabel>
            <Select
              value={newLesson.courseId}
              onChange={(e) => setNewLesson({ ...newLesson, courseId: e.target.value })}
              label="Course"
            >
              {courses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Duration (minutes)"
            type="number"
            value={newLesson.duration}
            onChange={(e) => setNewLesson({ ...newLesson, duration: parseInt(e.target.value, 10) || 0 })}
            required
          />
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Order"
            type="number"
            value={newLesson.order}
            onChange={(e) => setNewLesson({ ...newLesson, order: parseInt(e.target.value, 10) || 1 })}
            required
            helperText="Order within the course"
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Media Files
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <input
              accept="video/*,audio/*,image/*,.pdf,.doc,.docx"
              style={{ display: 'none' }}
              id="media-upload"
              type="file"
              multiple
              onChange={onMediaFileChange}
              disabled={isUploadingMedia}
            />
            <Button
              variant="outlined"
              component="label"
              htmlFor="media-upload"
              startIcon={<UploadIcon />}
              disabled={isUploadingMedia}
            >
              Upload Media Files
            </Button>
            <Typography variant="body2" color="text.secondary">
              {selectedMediaFiles.length} file(s) selected
            </Typography>
            {isUploadingMedia && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="primary">
                  Uploading {uploadingFileName}...
                </Typography>
              </Box>
            )}
          </Box>
          {mediaPreview.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {mediaPreview.map((preview, index) => (
                <Chip
                  key={index}
                  label={preview.file.name}
                  onDelete={() => removeMediaFile(index)}
                  size="small"
                />
              ))}
            </Box>
          )}

          {/* Pre-uploaded Media Files Display */}
          {newLesson.mediaFiles && newLesson.mediaFiles.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                📹 Pre-uploaded Videos ({newLesson.mediaFiles.length})
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {newLesson.mediaFiles.map((file: MediaFile, index: number) => (
                  <Chip
                    key={file.id}
                    label={file.title}
                    icon={<VideoIcon />}
                    color="primary"
                    variant="outlined"
                    size="small"
                    onDelete={() => {
                      setNewLesson((prev: any) => ({
                        ...prev,
                        mediaFiles: prev.mediaFiles.filter((f: MediaFile) => f.id !== file.id)
                      }));
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Grid>


        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Learning Objectives
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <TextField
              fullWidth
              label="Add objective"
              value={objectiveInput}
              onChange={(e) => setObjectiveInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addObjective()}
            />
            <Button variant="outlined" onClick={addObjective}>
              Add
            </Button>
          </Box>
          {newLesson.objectives.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {newLesson.objectives.map((objective: string, index: number) => (
                <Chip
                  key={index}
                  label={objective}
                  onDelete={() => removeObjective(index)}
                  size="small"
                />
              ))}
            </Box>
          )}
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Resources
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <TextField
              fullWidth
              label="Resource title"
              value={resourceInput.title}
              onChange={(e) => setResourceInput({ ...resourceInput, title: e.target.value })}
            />
            <TextField
              fullWidth
              label="URL"
              value={resourceInput.url}
              onChange={(e) => setResourceInput({ ...resourceInput, url: e.target.value })}
            />
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={resourceInput.type}
                onChange={(e) => setResourceInput({ ...resourceInput, type: e.target.value })}
                label="Type"
              >
                <MenuItem value="LINK">Link</MenuItem>
                <MenuItem value="PDF">PDF</MenuItem>
                <MenuItem value="VIDEO">Video</MenuItem>
                <MenuItem value="AUDIO">Audio</MenuItem>
                <MenuItem value="DOCUMENT">Document</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={addResource}>
              Add
            </Button>
          </Box>
          {newLesson.resources.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {newLesson.resources.map((resource: any, index: number) => (
                <Chip
                  key={index}
                  label={`${resource.title} (${resource.type})`}
                  onDelete={() => removeResource(index)}
                  size="small"
                />
              ))}
            </Box>
          )}
        </Grid>
      </Grid>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button
        onClick={onSubmit}
        variant="contained"
        disabled={isCreating}
        startIcon={isCreating ? <CircularProgress size={20} /> : <AddIcon />}
      >
        {isCreating ? 'Creating...' : 'Create Lesson'}
      </Button>
    </DialogActions>
  </Dialog>
);

interface ViewLessonDialogProps {
  open: boolean;
  onClose: () => void;
  lesson: Lesson | null;
  courses: Course[];
}

export const ViewLessonDialog: React.FC<ViewLessonDialogProps> = ({
  open,
  onClose,
  lesson,
  courses,
}) => {
  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'VIDEO': return <VideoIcon />;
      case 'AUDIO': return <AudioIcon />;
      case 'IMAGE': return <ImageIcon />;
      case 'PDF': return <PdfIcon />;
      default: return <DocumentIcon />;
    }
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / (k ** i)).toFixed(2))} ${sizes[i]}`;
  };

  if (!lesson) return null;

  const course = courses.find(c => c.id === lesson.courseId);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Lesson Details</DialogTitle>
      <DialogContent>
        <Box>
          {lesson.thumbnail && (
            <Box sx={{ mb: 2, textAlign: 'center' }}>
              <img
                src={lesson.thumbnail}
                alt={lesson.title}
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
            {lesson.title}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Chip label={`Course: ${course?.title || 'Unknown'}`} variant="outlined" />
            <Chip label={`Order: ${lesson.order}`} variant="outlined" />
            <Chip label={formatDuration(lesson.duration)} variant="outlined" />
            <Chip
              label={lesson.isPublished ? 'Published' : 'Draft'}
              color={lesson.isPublished ? 'success' : 'default'}
            />
          </Box>

          <Typography variant="body1" paragraph>
            {lesson.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="h6" gutterBottom>
            Content
          </Typography>
          <Box
            sx={{
              p: 2,
              bgcolor: 'grey.800',
              color: 'white',
              borderRadius: 1,
              maxHeight: '300px',
              overflow: 'auto',
              '& *': {
                color: 'white !important',
              },
              '& p': {
                color: 'white !important',
                margin: '0.5rem 0',
              },
              '& h1, & h2, & h3, & h4, & h5, & h6': {
                color: 'white !important',
                margin: '0.5rem 0',
              },
              '& a': {
                color: '#90caf9 !important',
              },
              '& code': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: 'white !important',
                padding: '0.2rem 0.4rem',
                borderRadius: '0.25rem',
              },
              '& pre': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: 'white !important',
                padding: '1rem',
                borderRadius: '0.5rem',
                overflow: 'auto',
              }
            }}
            dangerouslySetInnerHTML={{ __html: lesson.content }}
          />

          {lesson.mediaFiles.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Media Files ({lesson.mediaFiles.length})
              </Typography>
              <List>
                {lesson.mediaFiles.map((file, index) => (
                  <ListItem key={index}>
                    <Avatar sx={{ mr: 2 }}>
                      {getMediaIcon(file.type)}
                    </Avatar>
                    <ListItemText
                      primary={file.title}
                      secondary={`${file.type} • ${formatFileSize(file.size)}${file.duration ? ` • ${formatDuration(file.duration)}` : ''}`}
                    />
                  </ListItem>
                ))}
              </List>
            </>
          )}

          {lesson.objectives.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Learning Objectives
              </Typography>
              <List>
                {lesson.objectives.map((objective, index) => (
                  <ListItem key={index}>
                    <ListItemText primary={`${index + 1}. ${objective}`} />
                  </ListItem>
                ))}
              </List>
            </>
          )}

          {lesson.resources.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" gutterBottom>
                Resources
              </Typography>
              <List>
                {lesson.resources.map((resource, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={resource.title}
                      secondary={`${resource.type} • ${resource.url}`}
                    />
                  </ListItem>
                ))}
              </List>
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

interface EditLessonDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: () => void;
  newLesson: any;
  setNewLesson: (lesson: any) => void;
  courses: Course[];
  selectedMediaFiles: File[];
  mediaPreview: { file: File; url: string }[];
  onMediaFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeMediaFile: (index: number) => void;
  objectiveInput: string;
  setObjectiveInput: (input: string) => void;
  addObjective: () => void;
  removeObjective: (index: number) => void;
  resourceInput: any;
  setResourceInput: (input: any) => void;
  addResource: () => void;
  removeResource: (index: number) => void;
  isUpdating: boolean;
  removedMediaFiles: MediaFile[];
  setRemovedMediaFiles: (files: MediaFile[] | ((prev: MediaFile[]) => MediaFile[])) => void;
  isUploadingMedia: boolean;
  uploadingFileName: string | null;
}

export const EditLessonDialog: React.FC<EditLessonDialogProps> = ({
  open,
  onClose,
  onSubmit,
  newLesson,
  setNewLesson,
  courses,
  selectedMediaFiles,
  mediaPreview,
  onMediaFileChange,
  removeMediaFile,
  objectiveInput,
  setObjectiveInput,
  addObjective,
  removeObjective,
  resourceInput,
  setResourceInput,
  addResource,
  removeResource,
  isUpdating,
  removedMediaFiles,
  setRemovedMediaFiles,
  isUploadingMedia,
  uploadingFileName,
}) => (
  <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
    <DialogTitle>Edit Lesson</DialogTitle>
    <DialogContent>
      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Lesson Title"
            value={newLesson.title}
            onChange={(e) => setNewLesson({ ...newLesson, title: e.target.value })}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Description"
            value={newLesson.description}
            onChange={(e) => setNewLesson({ ...newLesson, description: e.target.value })}
            multiline
            rows={3}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Content"
            value={newLesson.content}
            onChange={(e) => setNewLesson({ ...newLesson, content: e.target.value })}
            multiline
            rows={4}
            required
            helperText="HTML or Markdown content for the lesson"
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <FormControl fullWidth required>
            <InputLabel>Course</InputLabel>
            <Select
              value={newLesson.courseId}
              onChange={(e) => setNewLesson({ ...newLesson, courseId: e.target.value })}
              label="Course"
            >
              {courses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Duration (minutes)"
            type="number"
            value={newLesson.duration}
            onChange={(e) => setNewLesson({ ...newLesson, duration: parseInt(e.target.value, 10) || 0 })}
            required
          />
        </Grid>

        <Grid item xs={12} sm={3}>
          <TextField
            fullWidth
            label="Order"
            type="number"
            value={newLesson.order}
            onChange={(e) => setNewLesson({ ...newLesson, order: parseInt(e.target.value, 10) || 1 })}
            required
            helperText="Order within the course"
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Additional Media Files
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <input
              accept="video/*,audio/*,image/*,.pdf,.doc,.docx"
              style={{ display: 'none' }}
              id="edit-media-upload"
              type="file"
              multiple
              onChange={onMediaFileChange}
              disabled={isUploadingMedia}
            />
            <Button
              variant="outlined"
              component="label"
              htmlFor="edit-media-upload"
              startIcon={<UploadIcon />}
              disabled={isUploadingMedia}
            >
              Upload Additional Media
            </Button>
            <Typography variant="body2" color="text.secondary">
              {selectedMediaFiles.length} new file(s) selected
            </Typography>
            {isUploadingMedia && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="primary">
                  Uploading {uploadingFileName}...
                </Typography>
              </Box>
            )}
          </Box>
          {mediaPreview.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {mediaPreview.map((preview, index) => (
                <Chip
                  key={index}
                  label={preview.file.name}
                  onDelete={() => removeMediaFile(index)}
                  size="small"
                />
              ))}
            </Box>
          )}

          {/* Pre-uploaded Media Files Display */}
          {newLesson.mediaFiles && newLesson.mediaFiles.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                📹 Pre-uploaded Videos ({newLesson.mediaFiles.length})
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {newLesson.mediaFiles.map((file: MediaFile, index: number) => (
                  <Chip
                    key={file.id}
                    label={file.title}
                    icon={<VideoIcon />}
                    color="primary"
                    variant="outlined"
                    size="small"
                    onDelete={() => {
                      console.log('🔍 Removing file:', file.title);
                      console.log('🔍 Current mediaFiles before removal:', newLesson.mediaFiles.length);

                      // Add to removed files list
                      setRemovedMediaFiles((prev: MediaFile[]) => {
                        const updated = [...prev, file];
                        console.log('🔍 Updated removedMediaFiles:', updated.length);
                        return updated;
                      });

                      // Remove from lesson media files
                      setNewLesson((prev: any) => {
                        const updated = {
                          ...prev,
                          mediaFiles: prev.mediaFiles.filter((f: MediaFile) => f.id !== file.id)
                        };
                        console.log('🔍 Updated mediaFiles after removal:', updated.mediaFiles.length);
                        return updated;
                      });
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Learning Objectives
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <TextField
              fullWidth
              label="Add objective"
              value={objectiveInput}
              onChange={(e) => setObjectiveInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addObjective()}
            />
            <Button variant="outlined" onClick={addObjective}>
              Add
            </Button>
          </Box>
          {newLesson.objectives.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {newLesson.objectives.map((objective: string, index: number) => (
                <Chip
                  key={index}
                  label={objective}
                  onDelete={() => removeObjective(index)}
                  size="small"
                />
              ))}
            </Box>
          )}
        </Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Resources
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
            <TextField
              fullWidth
              label="Resource title"
              value={resourceInput.title}
              onChange={(e) => setResourceInput({ ...resourceInput, title: e.target.value })}
            />
            <TextField
              fullWidth
              label="URL"
              value={resourceInput.url}
              onChange={(e) => setResourceInput({ ...resourceInput, url: e.target.value })}
            />
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={resourceInput.type}
                onChange={(e) => setResourceInput({ ...resourceInput, type: e.target.value })}
                label="Type"
              >
                <MenuItem value="LINK">Link</MenuItem>
                <MenuItem value="PDF">PDF</MenuItem>
                <MenuItem value="VIDEO">Video</MenuItem>
                <MenuItem value="AUDIO">Audio</MenuItem>
                <MenuItem value="DOCUMENT">Document</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" onClick={addResource}>
              Add
            </Button>
          </Box>
          {newLesson.resources.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {newLesson.resources.map((resource: any, index: number) => (
                <Chip
                  key={index}
                  label={`${resource.title} (${resource.type})`}
                  onDelete={() => removeResource(index)}
                  size="small"
                />
              ))}
            </Box>
          )}
        </Grid>
      </Grid>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cancel</Button>
      <Button
        onClick={onSubmit}
        variant="contained"
        disabled={isUpdating}
        startIcon={isUpdating ? <CircularProgress size={20} /> : <EditIcon />}
      >
        {isUpdating ? 'Updating...' : 'Update Lesson'}
      </Button>
    </DialogActions>
  </Dialog>
);
