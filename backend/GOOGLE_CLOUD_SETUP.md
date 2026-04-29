# Google Cloud Storage Setup

This document explains how to set up Google Cloud Storage for file uploads in the Tru-Distance project.

## Environment Variables

Add the following environment variables to your `.env` file:

```env
# Google Cloud Storage Configuration
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_BUCKET_NAME=your-bucket-name
GOOGLE_CLOUD_KEY_FILE=path/to/your/service-account-key.json
# Alternative: Use service account key as JSON string
# GOOGLE_CLOUD_CREDENTIALS={"type":"service_account","project_id":"your-project-id",...}
```

**Important**: Make sure to use the exact project ID and bucket name from your Google Cloud Console. The error "The billing account for the owning project is disabled in state closed" usually means:
- Wrong project ID
- Bucket doesn't exist
- Service account key is invalid
- Billing account is not properly linked

## Setup Steps

### 1. Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Note down your Project ID

### 2. Enable Google Cloud Storage API
1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Cloud Storage API"
3. Click on it and enable it

### 3. Create a Service Account
1. Go to "IAM & Admin" > "Service Accounts"
2. Click "Create Service Account"
3. Give it a name (e.g., "tru-distance-storage")
4. Add a description
5. Click "Create and Continue"

### 4. Grant Permissions
1. In the "Grant this service account access to project" section:
   - Select "Storage Admin" role
   - Click "Continue"

### 5. Create and Download Key
1. Click on the created service account
2. Go to "Keys" tab
3. Click "Add Key" > "Create new key"
4. Choose "JSON" format
5. Download the key file
6. Place it in your project directory (e.g., `backend/keys/service-account-key.json`)

### 6. Create a Storage Bucket
1. Go to "Cloud Storage" > "Buckets"
2. Click "Create Bucket"
3. Choose a globally unique name
4. Select a location
5. Choose "Standard" storage class
6. Choose "Uniform" access control
7. Click "Create"

### 7. Configure Environment Variables
Update your `.env` file with the actual values:

```env
GOOGLE_CLOUD_PROJECT_ID=your-actual-project-id
GOOGLE_CLOUD_BUCKET_NAME=your-actual-bucket-name
GOOGLE_CLOUD_KEY_FILE=./keys/service-account-key.json
```

## File Structure

The uploaded files will be organized in the following structure in your bucket:

```
your-bucket-name/
├── images/
│   ├── course-thumbnails/
│   ├── user-avatars/
│   └── general-images/
├── videos/
│   ├── course-videos/
│   └── general-videos/
└── documents/
    ├── course-materials/
    └── general-documents/
```

## API Endpoints

### Test GCS Connection
```
GET /api/upload/test-gcs
Authorization: Bearer <token>

Response:
{
  "success": true,
  "message": "Google Cloud Storage connection successful",
  "result": {
    "connected": true,
    "message": "Successfully connected to Google Cloud Storage"
  }
}
```

### Image Upload
```
POST /api/upload/images
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body:
- images: File[] (max 5MB each, max 10 files)
```

### Video Upload
```
POST /api/upload/videos
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body:
- videos: File[] (max 100MB each, max 5 files)
```

### Document Upload
```
POST /api/upload/documents
Content-Type: multipart/form-data
Authorization: Bearer <token>

Body:
- documents: File[] (max 10MB each, max 10 files)
```

### Course Image Upload
```
POST /api/courses/upload-image
Content-Type: multipart/form-data
Authorization: Bearer <admin-token>

Body:
- image: File (max 5MB)
```

## File Types Supported

### Images
- JPEG, JPG, PNG, GIF, WebP
- Max size: 5MB per file
- Max files: 10 per request

### Videos
- MP4, AVI, MOV, WMV, FLV, WebM, MKV
- Max size: 100MB per file
- Max files: 5 per request

### Documents
- PDF, DOC, DOCX, TXT, RTF
- Max size: 10MB per file
- Max files: 10 per request

## Security Notes

1. **Service Account Key**: Keep your service account key file secure and never commit it to version control
2. **Bucket Permissions**: The service account has Storage Admin access - consider using more restrictive roles in production
3. **File Access**: All uploaded files are made publicly accessible by default
4. **CORS**: Configure CORS on your bucket if needed for direct browser uploads

## Troubleshooting

### Common Issues

1. **Authentication Error**: Check that your service account key file path is correct
2. **Bucket Not Found**: Verify the bucket name and that it exists
3. **Permission Denied**: Ensure the service account has Storage Admin role
4. **File Too Large**: Check file size limits in the multer configuration

### Debug Mode

To enable debug logging, set:
```env
NODE_ENV=development
```

This will show detailed logs of the upload process.

## Production Considerations

1. **CDN**: Consider using Google Cloud CDN for better performance
2. **Lifecycle Rules**: Set up lifecycle rules to manage old files
3. **Monitoring**: Enable monitoring and alerting for storage usage
4. **Backup**: Implement backup strategies for critical files
5. **Access Control**: Use signed URLs for private file access
