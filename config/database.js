const admin = require('firebase-admin');

const initializeFirebase = () => {
  try {
    // Check if Firebase is already initialized
    if (admin.apps.length === 0) {
      // Method 1: Try service account from environment variable
      if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        console.log('🔑 Using service account from environment variable');
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID
        });
      } 
      // Method 2: Try service account from file
      else {
        console.log('📁 Trying service account from file...');
        try {
          const serviceAccount = require('../firebase-service-account.json');
          admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            projectId: process.env.FIREBASE_PROJECT_ID || 'match-make-dcbba'
          });
          console.log('✅ Using service account from file');
        } catch (fileError) {
          console.log('📱 Using project ID only (requires Firebase CLI or App Default Credentials)');
          admin.initializeApp({
            projectId: process.env.FIREBASE_PROJECT_ID || 'match-make-dcbba'
          });
        }
      }
      
      console.log('🔥 Firebase initialized successfully!');
      console.log('📊 Project ID:', admin.app().options.projectId || 'Not specified');
    }
    
    return admin.firestore();
    
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error.message);
    
    if (error.message.includes('service account')) {
      console.log('💡 Make sure FIREBASE_SERVICE_ACCOUNT_KEY is set in your environment');
    } else if (error.message.includes('project')) {
      console.log('💡 Make sure FIREBASE_PROJECT_ID is set in your environment');
    }
    
    process.exit(1);
  }
};

module.exports = { initializeFirebase, admin };
