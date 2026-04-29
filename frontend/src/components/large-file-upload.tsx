import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Button,
  LinearProgress,
  Typography,
  Alert,
  Card,
  CardContent,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Refresh as RetryIcon,
} from '@mui/icons-material';
import { largeUploadAPI, UploadProgress, UploadResult } from '../api/large-upload.api';

interface LargeFileUploadProps {
  onUploadComplete: (result: UploadResult) => void;
  onUploadError?: (error: any) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in bytes
  folder?: string;
  disabled?: boolean;
}

interface UploadState {
  isUploading: boolean;
  progress: UploadProgress | null;
  result: UploadResult | null;
  error: string | null;
  uploadId: string | null;
}

export const LargeFileUpload: React.FC<LargeFileUploadProps> = ({
  onUploadComplete,
  onUploadError,
  acceptedTypes = ['video/*', 'audio/*', 'application/pdf'],
  maxSize = 1024 * 1024 * 1024, // 1GB default
  folder = 'uploads',
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: null,
    result: null,
    error: null,
    uploadId: null,
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / (k ** i)).toFixed(2))} ${sizes[i]}`;
  };

  const uploadFile = useCallback(async (file: File) => {
    try {
      const result = await largeUploadAPI.uploadWithRetry(file, {
        folder,
        onProgress: (progress: UploadProgress) => {
          setUploadState(prev => ({
            ...prev,
            progress,
          }));
        },
        onError: (error: any) => {
          setUploadState(prev => ({
            ...prev,
            isUploading: false,
            error: error.message || 'Upload failed',
          }));
          if (onUploadError) {
            onUploadError(error);
          }
        },
      });

      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        result,
        progress: {
          bytesUploaded: result.size,
          totalBytes: result.size,
          percentage: 100,
          isComplete: true,
        },
      }));

      onUploadComplete(result);
    } catch (error: any) {
      setUploadState(prev => ({
        ...prev,
        isUploading: false,
        error: error.message || 'Upload failed',
      }));
      if (onUploadError) {
        onUploadError(error);
      }
    }
  }, [folder, onUploadError, onUploadComplete]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > maxSize) {
      setUploadState(prev => ({
        ...prev,
        error: `File size (${formatFileSize(file.size)}) exceeds maximum allowed size (${formatFileSize(maxSize)})`,
      }));
      return;
    }

    // Validate file type
    const isValidType = acceptedTypes.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return file.type === type;
    });

    if (!isValidType) {
      setUploadState(prev => ({
        ...prev,
        error: `File type ${file.type} is not allowed. Accepted types: ${acceptedTypes.join(', ')}`,
      }));
      return;
    }

    // Reset state and start upload
    setUploadState({
      isUploading: true,
      progress: null,
      result: null,
      error: null,
      uploadId: null,
    });

    // Start upload
    uploadFile(file);
  }, [acceptedTypes, maxSize, uploadFile]);

  const handleRetry = () => {
    if (fileInputRef.current?.files?.[0]) {
      uploadFile(fileInputRef.current.files[0]);
    }
  };

  const handleCancel = async () => {
    if (uploadState.uploadId) {
      try {
        await largeUploadAPI.cancelUpload(uploadState.uploadId);
      } catch (error) {
        console.error('Failed to cancel upload:', error);
      }
    }

    setUploadState({
      isUploading: false,
      progress: null,
      result: null,
      error: null,
      uploadId: null,
    });
  };

  const handleReset = () => {
    setUploadState({
      isUploading: false,
      progress: null,
      result: null,
      error: null,
      uploadId: null,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getStatusIcon = () => {
    if (uploadState.error) return <ErrorIcon color="error" />;
    if (uploadState.result) return <CheckIcon color="success" />;
    if (uploadState.isUploading) return <CircularProgress size={20} />;
    return <UploadIcon />;
  };

  const getStatusText = () => {
    if (uploadState.error) return 'Upload Failed';
    if (uploadState.result) return 'Upload Complete';
    if (uploadState.isUploading) return 'Uploading...';
    return 'Select File';
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto' }}>
      <CardContent>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Large File Upload
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Upload files up to {formatFileSize(maxSize)}. Supports resumable uploads for large files.
          </Typography>
        </Box>

        {/* File Input */}
        <Box sx={{ mb: 3 }}>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedTypes.join(',')}
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            disabled={disabled || uploadState.isUploading}
          />
          <Button
            variant="contained"
            component="label"
            startIcon={getStatusIcon()}
            disabled={disabled || uploadState.isUploading}
            sx={{ mb: 2 }}
          >
            {getStatusText()}
          </Button>
        </Box>

        {/* Progress Section */}
        {uploadState.isUploading && uploadState.progress && (
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">
                Uploading... {uploadState.progress.percentage}%
              </Typography>
              <Typography variant="body2">
                {formatFileSize(uploadState.progress.bytesUploaded)} / {formatFileSize(uploadState.progress.totalBytes)}
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={uploadState.progress.percentage}
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<CancelIcon />}
                onClick={handleCancel}
                size="small"
              >
                Cancel
              </Button>
            </Box>
          </Box>
        )}

        {/* Success Section */}
        {uploadState.result && (
          <Box sx={{ mb: 3 }}>
            <Alert severity="success" sx={{ mb: 2 }}>
              File uploaded successfully!
            </Alert>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Chip
                label={`Size: ${formatFileSize(uploadState.result.size)}`}
                variant="outlined"
                size="small"
              />
              <Chip
                label={`File: ${uploadState.result.fileName}`}
                variant="outlined"
                size="small"
              />
            </Box>
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Button
                variant="outlined"
                onClick={handleReset}
                size="small"
              >
                Upload Another File
              </Button>
            </Box>
          </Box>
        )}

        {/* Error Section */}
        {uploadState.error && (
          <Box sx={{ mb: 3 }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadState.error}
            </Alert>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<RetryIcon />}
                onClick={handleRetry}
                size="small"
              >
                Retry
              </Button>
              <Button
                variant="outlined"
                onClick={handleReset}
                size="small"
              >
                Reset
              </Button>
            </Box>
          </Box>
        )}

        {/* Accepted Types Info */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Accepted file types: {acceptedTypes.join(', ')}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LargeFileUpload;
