// Quick Firestore setup script
require('dotenv').config();
const { initializeFirebase } = require('./config/database');

async function setupFirestore() {
  try {
    console.log('🔥 Setting up Firestore database...');
    
    const db = initializeFirebase();
    
    // Create a simple test collection to initialize the database
    console.log('📝 Creating initial collection...');
    
    await db.collection('setup').doc('init').set({
      initialized: true,
      timestamp: new Date(),
      message: 'LocalConnect Firestore is ready!'
    });
    
    console.log('✅ Firestore database created successfully!');
    console.log('🗂️ Collections ready for LocalConnect');
    
    // Clean up the setup document
    await db.collection('setup').doc('init').delete();
    console.log('🧹 Cleanup completed');
    
    console.log('\n🎉 Your Firestore is ready! Run npm run test:firebase again');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.message.includes('NOT_FOUND')) {
      console.log('\n💡 Solution: Go to Firebase Console and create Firestore database');
      console.log('   1. Visit: https://console.firebase.google.com');
      console.log('   2. Select: match-make-dcbba');
      console.log('   3. Click: Firestore Database → Create database → Test mode');
    }
  }
  
  process.exit(0);
}

setupFirestore();
