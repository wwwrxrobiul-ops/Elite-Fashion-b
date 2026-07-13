import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyArWI7Xb01baAAyAdYWHFOwRmRoKZefLIo",
  authDomain: "regal-choir-sqhhs.firebaseapp.com",
  projectId: "regal-choir-sqhhs",
  storageBucket: "regal-choir-sqhhs.firebasestorage.app",
  messagingSenderId: "498311990759",
  appId: "1:498311990759:web:3296e2db9359b423df0142"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID
const db = getFirestore(app, "ai-studio-elitefashion-8b323292-8a7f-4f21-8268-b22acc11ba90");

// Initialize Auth
const auth = getAuth(app);

export { db, auth };
