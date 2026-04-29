import express from 'express';
import { imageUpload, videoUpload, documentUpload } from '../services/multer.services';
import verifyToken from '../middleware/auth.middleware';

import { errorWrap } from '../utils/error.utils';
import { uploadImage, uploadVideo, uploadDocument, testGCSConnection, checkBucketPermissions, getUploadProgress } from '../controllers/upload.controller';

const router = express.Router();

// Image upload routes
router.post(
  '/images',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  imageUpload.array('images'),
  errorWrap(uploadImage, 'Could not upload images')
);

// Video upload routes
router.post(
  '/videos',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  videoUpload.array('videos'),
  errorWrap(uploadVideo, 'Could not upload videos')
);

// Document upload routes
router.post(
  '/documents',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  documentUpload.array('documents'),
  errorWrap(uploadDocument, 'Could not upload documents')
);

// Test GCS connection
router.get(
  '/test-gcs',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  errorWrap(testGCSConnection, 'Could not test GCS connection')
);

// Check bucket permissions
router.get(
  '/check-permissions',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  errorWrap(checkBucketPermissions, 'Could not check bucket permissions')
);

// Get upload progress
router.get(
  '/progress/:uploadId',
  errorWrap(verifyToken, 'Could not verify JWT token'),
  errorWrap(getUploadProgress, 'Could not get upload progress')
);

export default router;
