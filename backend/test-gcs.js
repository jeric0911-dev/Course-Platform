// Simple test script to verify Google Cloud Storage configuration
// Run with: node test-gcs.js

const { Storage } = require('@google-cloud/storage');
require('dotenv').config();

console.log('=== Google Cloud Storage Configuration Test ===\n');

// Check environment variables
console.log('1. Environment Variables:');
console.log('GOOGLE_CLOUD_PROJECT_ID:', process.env.GOOGLE_CLOUD_PROJECT_ID || 'NOT SET');
console.log('GOOGLE_CLOUD_BUCKET_NAME:', process.env.GOOGLE_CLOUD_BUCKET_NAME || 'NOT SET');
console.log('GOOGLE_CLOUD_KEY_FILE:', process.env.GOOGLE_CLOUD_KEY_FILE || 'NOT SET');
console.log('GOOGLE_CLOUD_CREDENTIALS:', process.env.GOOGLE_CLOUD_CREDENTIALS ? 'SET' : 'NOT SET');
console.log('');

// Validate required variables
const missingVars = [];
if (!process.env.GOOGLE_CLOUD_PROJECT_ID) missingVars.push('GOOGLE_CLOUD_PROJECT_ID');
if (!process.env.GOOGLE_CLOUD_BUCKET_NAME) missingVars.push('GOOGLE_CLOUD_BUCKET_NAME');
if (!process.env.GOOGLE_CLOUD_KEY_FILE && !process.env.GOOGLE_CLOUD_CREDENTIALS) {
  missingVars.push('GOOGLE_CLOUD_KEY_FILE or GOOGLE_CLOUD_CREDENTIALS');
}

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingVars.join(', '));
  console.error('Please set these variables in your .env file');
  process.exit(1);
}

console.log('✅ All required environment variables are set\n');

// Test GCS connection
async function testGCSConnection() {
  try {
    console.log('2. Testing Google Cloud Storage connection...');

    const config = {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    };

    if (process.env.GOOGLE_CLOUD_KEY_FILE) {
      config.keyFilename = process.env.GOOGLE_CLOUD_KEY_FILE;
      console.log('Using key file:', process.env.GOOGLE_CLOUD_KEY_FILE);
    } else if (process.env.GOOGLE_CLOUD_CREDENTIALS) {
      config.credentials = JSON.parse(process.env.GOOGLE_CLOUD_CREDENTIALS);
      console.log('Using credentials from environment variable');
    }

    const storage = new Storage(config);
    const bucket = storage.bucket(process.env.GOOGLE_CLOUD_BUCKET_NAME);

    console.log('Project ID:', config.projectId);
    console.log('Bucket Name:', process.env.GOOGLE_CLOUD_BUCKET_NAME);

    // Test bucket access
    console.log('Testing bucket access...');
    const [metadata] = await bucket.getMetadata();
    console.log('✅ Bucket found:', metadata.name);
    console.log('✅ Location:', metadata.location);
    console.log('✅ Storage Class:', metadata.storageClass);

    // Test file upload (small test file)
    console.log('\n3. Testing file upload...');
    const testFileName = `test-${Date.now()}.txt`;
    const file = bucket.file(testFileName);

    await file.save('This is a test file', {
      metadata: {
        contentType: 'text/plain',
        metadata: {
          originalName: 'test.txt',
        },
      },
    });
    console.log('✅ Test file uploaded successfully');

    // Check if bucket has uniform bucket-level access
    const [bucketMetadata] = await bucket.getMetadata();
    const hasUniformAccess = bucketMetadata.iamConfiguration?.uniformBucketLevelAccess?.enabled;

    if (hasUniformAccess) {
      console.log('ℹ️  Bucket has uniform bucket-level access enabled');
      console.log('ℹ️  Files will be accessible if bucket is publicly readable');

      // Test public access
      const publicUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_BUCKET_NAME}/${testFileName}`;
      console.log('✅ Public URL:', publicUrl);

      // Try to access the file
      try {
        const response = await fetch(publicUrl);
        if (response.ok) {
          console.log('✅ File is publicly accessible');
        } else {
          console.log('⚠️  File is not publicly accessible (bucket may not be public)');
          console.log('💡 To make bucket public, run: gsutil iam ch allUsers:objectViewer gs://' + process.env.GOOGLE_CLOUD_BUCKET_NAME);
        }
      } catch (error) {
        console.log('⚠️  Could not test public access:', error.message);
      }
    } else {
      // Make file public (for non-uniform buckets)
      await file.makePublic();
      console.log('✅ Test file made public');

      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${process.env.GOOGLE_CLOUD_BUCKET_NAME}/${testFileName}`;
      console.log('✅ Public URL:', publicUrl);
    }

    // Clean up test file
    await file.delete();
    console.log('✅ Test file deleted');

    console.log('\n🎉 All tests passed! Google Cloud Storage is properly configured.');

  } catch (error) {
    console.error('\n❌ Error testing Google Cloud Storage:');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);

    if (error.message.includes('billing account')) {
      console.error('\n💡 Solution: Check your Google Cloud billing account:');
      console.error('1. Go to https://console.cloud.google.com/billing');
      console.error('2. Ensure billing account is active');
      console.error('3. Link your project to the billing account');
    } else if (error.message.includes('not found')) {
      console.error('\n💡 Solution: Check your project and bucket:');
      console.error('1. Verify project ID is correct');
      console.error('2. Verify bucket name exists');
      console.error('3. Check service account permissions');
    } else if (error.message.includes('permission')) {
      console.error('\n💡 Solution: Check service account permissions:');
      console.error('1. Go to IAM & Admin > Service Accounts');
      console.error('2. Ensure service account has Storage Admin role');
      console.error('3. Regenerate service account key if needed');
    }

    process.exit(1);
  }
}

testGCSConnection();
