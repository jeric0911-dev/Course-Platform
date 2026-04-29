# Google Cloud Storage Debug Guide

This guide helps you troubleshoot Google Cloud Storage integration issues.

## Common Error: "The billing account for the owning project is disabled in state closed"

This error typically occurs due to one of these issues:

### 1. **Environment Variables Not Set**
Check if all required environment variables are properly set:

```bash
# Check your .env file contains:
GOOGLE_CLOUD_PROJECT_ID=your-actual-project-id
GOOGLE_CLOUD_BUCKET_NAME=your-actual-bucket-name
GOOGLE_CLOUD_KEY_FILE=./keys/service-account-key.json
# OR
GOOGLE_CLOUD_CREDENTIALS={"type":"service_account",...}
```

### 2. **Service Account Key Issues**
- **File not found**: Check if the key file path is correct
- **Invalid JSON**: Verify the JSON format is valid
- **Wrong permissions**: Ensure the service account has Storage Admin role

### 3. **Project/Bucket Issues**
- **Wrong Project ID**: Verify the project ID matches your Google Cloud project
- **Bucket doesn't exist**: Check if the bucket name is correct and exists
- **Wrong region**: Ensure the bucket is in the correct region

## Debugging Steps

### Step 1: Test GCS Connection
Use the test endpoint to verify your configuration:

```bash
# Test with authentication
curl -X GET "http://localhost:8080/api/upload/test-gcs" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Step 2: Check Environment Variables
Add this to your server startup to verify environment variables:

```javascript
console.log('Environment check:');
console.log('GOOGLE_CLOUD_PROJECT_ID:', process.env.GOOGLE_CLOUD_PROJECT_ID);
console.log('GOOGLE_CLOUD_BUCKET_NAME:', process.env.GOOGLE_CLOUD_BUCKET_NAME);
console.log('GOOGLE_CLOUD_KEY_FILE:', process.env.GOOGLE_CLOUD_KEY_FILE);
console.log('GOOGLE_CLOUD_CREDENTIALS:', process.env.GOOGLE_CLOUD_CREDENTIALS ? 'Set' : 'Not set');
```

### Step 3: Verify Service Account Key
Test your service account key locally:

```javascript
// test-gcs-key.js
const { Storage } = require('@google-cloud/storage');

const storage = new Storage({
  projectId: 'your-project-id',
  keyFilename: 'path/to/your/service-account-key.json'
});

async function testConnection() {
  try {
    const bucket = storage.bucket('your-bucket-name');
    const [metadata] = await bucket.getMetadata();
    console.log('Success:', metadata.name);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testConnection();
```

### Step 4: Check Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Verify your project is active and billing is enabled
3. Check if the Storage API is enabled
4. Verify the service account has correct permissions
5. Confirm the bucket exists and is accessible

## Environment Variable Setup

### Option 1: Using Key File
```env
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_BUCKET_NAME=your-bucket-name
GOOGLE_CLOUD_KEY_FILE=./keys/service-account-key.json
```

### Option 2: Using JSON String
```env
GOOGLE_CLOUD_PROJECT_ID=your-project-id
GOOGLE_CLOUD_BUCKET_NAME=your-bucket-name
GOOGLE_CLOUD_CREDENTIALS={"type":"service_account","project_id":"your-project-id","private_key_id":"...","private_key":"...","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}
```

## Service Account Setup

### 1. Create Service Account
```bash
# Using gcloud CLI
gcloud iam service-accounts create tru-distance-storage \
  --display-name="Tru Distance Storage" \
  --description="Service account for file uploads"
```

### 2. Grant Permissions
```bash
# Grant Storage Admin role
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:tru-distance-storage@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"
```

### 3. Create and Download Key
```bash
# Create key file
gcloud iam service-accounts keys create ./keys/service-account-key.json \
  --iam-account=tru-distance-storage@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

## Bucket Setup

### 1. Create Bucket
```bash
# Using gcloud CLI
gsutil mb gs://your-bucket-name
```

### 2. Set Public Access
```bash
# Make bucket publicly readable
gsutil iam ch allUsers:objectViewer gs://your-bucket-name
```

### 3. Verify Bucket
```bash
# List buckets
gsutil ls

# Check bucket permissions
gsutil iam get gs://your-bucket-name
```

## Common Solutions

### Solution 1: Fix Billing Account
1. Go to Google Cloud Console > Billing
2. Ensure billing account is active
3. Link project to active billing account

### Solution 2: Fix Service Account
1. Go to IAM & Admin > Service Accounts
2. Check if service account exists
3. Verify it has Storage Admin role
4. Regenerate key if needed

### Solution 3: Fix Bucket Permissions
1. Go to Cloud Storage > Buckets
2. Click on your bucket
3. Go to Permissions tab
4. Add public access if needed

### Solution 4: Enable APIs
1. Go to APIs & Services > Library
2. Search for "Cloud Storage API"
3. Click Enable

## Testing Your Setup

### 1. Test Connection
```bash
curl -X GET "http://localhost:8080/api/upload/test-gcs" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Test Image Upload
```bash
curl -X POST "http://localhost:8080/api/upload/images" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "images=@test-image.jpg"
```

### 3. Test Course Image Upload
```bash
curl -X POST "http://localhost:8080/api/courses/upload-image" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -F "image=@course-thumbnail.jpg"
```

## Error Messages and Solutions

| Error Message | Solution |
|---------------|----------|
| "The billing account for the owning project is disabled" | Enable billing account in Google Cloud Console |
| "Project not found" | Check GOOGLE_CLOUD_PROJECT_ID |
| "Bucket not found" | Check GOOGLE_CLOUD_BUCKET_NAME |
| "Permission denied" | Check service account permissions |
| "Invalid key file" | Regenerate service account key |
| "API not enabled" | Enable Cloud Storage API |

## Production Considerations

1. **Security**: Use least privilege principle for service accounts
2. **Monitoring**: Set up monitoring and alerting
3. **Backup**: Implement backup strategies
4. **Costs**: Monitor storage usage and costs
5. **Access Control**: Use signed URLs for private files

## Support

If you're still having issues:

1. Check the server logs for detailed error messages
2. Verify all environment variables are set correctly
3. Test the service account key independently
4. Ensure all Google Cloud resources are properly configured
5. Check the Google Cloud Console for any service issues
