// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD7hw-kR9Xxye6UwPWyFEKF1ziXJnS-GeA",
  authDomain: "skillswap-d70a6.firebaseapp.com",
  projectId: "skillswap-d70a6",
  storageBucket: "skillswap-d70a6.firebasestorage.app",
  messagingSenderId: "118137679385",
  appId: "1:118137679385:web:98433f6a11306fee69c488"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
