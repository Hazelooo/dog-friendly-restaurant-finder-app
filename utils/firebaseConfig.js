import { initializeApp } from 'firebase/app'; 
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'; 
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage'; 
import { getStorage } from 'firebase/storage'; 
import { getFirestore } from 'firebase/firestore'; // Add this import line  

// Your Firebase configuration (obtained from Firebase console) 
const firebaseConfig = {   
  apiKey: "REVOKED_GOOGLE_API_KEY",   
  authDomain: "dog-friendly-restaurant.firebaseapp.com",   
  projectId: "dog-friendly-restaurant",   
  storageBucket: "dog-friendly-restaurant.appspot.com",   
  messagingSenderId: "727050016938",   
  appId: "1:727050016938:web:9be5b3c8e31f6d02a318d3" 
};   

// Initialize Firebase
const app = initializeApp(firebaseConfig);  

// Initialize Auth with persistence
const auth = initializeAuth(app, {   
  persistence: getReactNativePersistence(ReactNativeAsyncStorage) 
});  

// Get storage instance 
const storage = getStorage(app);  

// Initialize Firestore database 
const db = getFirestore(app); // Add this line to initialize db  

export { app, auth, storage, db }; // Add db to export list