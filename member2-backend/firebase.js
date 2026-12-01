import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBdHDlPUXzoeN9Fzwuuu9KbDBPGW6eDjnk",
  authDomain: "agriconnect-ai-d3023.firebaseapp.com",
  projectId: "agriconnect-ai-d3023",
  storageBucket: "agriconnect-ai-d3023.firebasestorage.app",
  messagingSenderId: "408599317406",
  appId: "1:408599317406:web:1d8ebf4ac469cdf382e48f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);