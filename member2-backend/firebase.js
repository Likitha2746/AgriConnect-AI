import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const requiredConfigKeys = [
  "apiKey",
  "authDomain",
  "projectId",
  "messagingSenderId",
  "appId"
];
const hasCoreFirebaseConfig = requiredConfigKeys.every(
  (key) => typeof firebaseConfig[key] === "string" && firebaseConfig[key].trim() !== ""
);
export const firebaseConfigured = hasCoreFirebaseConfig;
export const storageConfigured =
  typeof firebaseConfig.storageBucket === "string" &&
  firebaseConfig.storageBucket.trim() !== "";

let auth = null;
let db = null;
let storage = null;

if (hasCoreFirebaseConfig) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = storageConfigured ? getStorage(app) : null;
}

export { auth, db, storage };

export function requireFirebase() {
  if (!hasCoreFirebaseConfig || !auth || !db) {
    throw new Error(
      "Firebase is not configured. Copy .env.example to .env.local and add your Firebase web app settings."
    );
  }

  return { auth, db };
}

export function requireStorage() {
  requireFirebase();
  if (!storageConfigured || !storage) {
    throw new Error("Firebase Storage is not configured. Add its bucket setting to .env.local.");
  }
  return storage;
}
