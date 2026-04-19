// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// TODO: Replace the following with your app's Firebase project configuration
// You can find these values in the Firebase Console -> Project Settings
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "your-project.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "your-project-id",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "your-project.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Initialize Firebase
// Ensure that the app is initialized only once (important for Next.js SSR)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

/* 
 * NOT: 
 * Bu proje geçici olarak Zustand + LocalStorage üzerinden çalışıyor ancak 
 * gerçek zamanlı Firebase'e geçmek için gereken altyapı burada hazırlandı.
 * Kendi "firebaseConfig" bilgilerinizi Firebase Console'dan kopyalayıp
 * sisteminize (örn. .env.local dosyasına) eklediğinizde, `useAppStore.ts` içindeki
 * durum yönetimini buradaki `db` referanslarıyla değiştirebileceksiniz.
*/
