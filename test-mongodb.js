// Simple Firebase Firestore connection test
require('dotenv').config();
const { initializeFirebase, admin } = require('./config/database');
const ServiceProvider = require('./models/ServiceProvider');

console.log('🔥 Testing Firebase Firestore connection...');
console.log('Project ID:', process.env.FIREBASE_PROJECT_ID ? 'Found in .env' : 'NOT FOUND in .env');
console.log('Service Account:', process.env.FIREBASE_SERVICE_ACCOUNT_KEY ? 'Found in .env' : 'NOT FOUND in .env');

async function testFirestore() {
  try {
    console.log('\n⏳ Initializing Firebase...');
    
    // Initialize Firebase
    const db = initializeFirebase();
    console.log('✅ Firebase initialized successfully!');
    
    // Test basic Firestore operations
    console.log('\n⏳ Testing Firestore operations...');
    
    // Test writing a document
    const testDoc = {
      test: 'connection successful',
      timestamp: new Date(),
      from: 'test-script'
    };
    
    const docRef = await db.collection('test').add(testDoc);
    console.log('✅ Test document created with ID:', docRef.id);
    
    // Test reading the document
    const snapshot = await docRef.get();
    if (snapshot.exists) {
      console.log('✅ Test document read successfully:', snapshot.data());
    }
    
    // Test deleting the document
    await docRef.delete();
    console.log('✅ Test document deleted successfully!');
    
    // Test ServiceProvider model
    console.log('\n⏳ Testing ServiceProvider model...');
    const serviceProvider = new ServiceProvider();
    
    // Test creating a provider
    const testProvider = await serviceProvider.create({
      name: 'Test Provider',
      serviceType: 'plumber',
      location: 'Test Location',
      contact: '08012345678',
      description: 'Test description'
    });
    console.log('✅ Test provider created:', testProvider.name);
    
    // Test finding the provider
    const foundProvider = await serviceProvider.findByContact('08012345678');
    console.log('✅ Test provider found:', foundProvider ? foundProvider.name : 'Not found');
    
    // Test deactivating the provider
    await serviceProvider.deactivateProvider('08012345678');
    console.log('✅ Test provider deactivated');
    
    console.log('\n🎉 All Firebase tests passed! Your Firestore is working perfectly.');
    
  } catch (error) {
    console.error('\n❌ Firebase test failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    
    if (error.message.includes('service account')) {
      console.log('\n💡 Fix: Check your FIREBASE_SERVICE_ACCOUNT_KEY in .env');
    } else if (error.message.includes('project')) {
      console.log('\n💡 Fix: Check your FIREBASE_PROJECT_ID in .env');
    } else if (error.message.includes('permission')) {
      console.log('\n💡 Fix: Check Firestore security rules allow read/write');
    }
  } finally {
    console.log('\n🔌 Closing Firebase connection...');
    process.exit(0);
  }
}

testFirestore();
