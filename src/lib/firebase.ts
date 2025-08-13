// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "streamdeck-admin",
  "appId": "1:44253346883:web:644d2349af18170f5028f6",
  "storageBucket": "streamdeck-admin.firebasestorage.app",
  "apiKey": "AIzaSyAoF0bcC3uSfUZ7_bl7eqHChJ9NU10dhEg",
  "authDomain": "streamdeck-admin.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "44253346883"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
