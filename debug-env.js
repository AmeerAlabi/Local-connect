// Debug environment variables
require('dotenv').config();

console.log('🔍 Environment Variables Debug:');
console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('FIREBASE_PROJECT_ID:', process.env.FIREBASE_PROJECT_ID);
console.log('FIREBASE_SERVICE_ACCOUNT_KEY exists:', !!process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
console.log('FIREBASE_SERVICE_ACCOUNT_KEY length:', process.env.FIREBASE_SERVICE_ACCOUNT_KEY ? process.env.FIREBASE_SERVICE_ACCOUNT_KEY.length : 0);

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  try {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    console.log('✅ Service Account JSON is valid');
    console.log('Project ID from key:', parsed.project_id);
    console.log('Client email:', parsed.client_email);
  } catch (error) {
    console.log('❌ Service Account JSON is invalid:', error.message);
  }
} else {
  console.log('❌ FIREBASE_SERVICE_ACCOUNT_KEY not found in environment');
}
