// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// TODO: Replace the following with your app's Firebase project configuration
// Bu bilgileri Firebase Console -> Proje Ayarları (Project Settings) sekmesinden alabilirsiniz.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCcmJEjOJlfFu3bv_k68hY7JTQf9Pfl1NU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "colab-92e5d.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "colab-92e5d",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "colab-92e5d.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "320766490320",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:320766490320:web:5663190af641a1efced0d5"
};

// Initialize Firebase
// Next.js (Server Side Rendering) için uygulamanın sadece 1 kez başlatıldığından emin oluyoruz.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

console.log("Firebase config file successfully created and ready to use.");
