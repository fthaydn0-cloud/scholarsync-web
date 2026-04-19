import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCcmJEjOJlfFu3bv_k68hY7JTQf9Pfl1NU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "colab-92e5d.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "colab-92e5d",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "colab-92e5d.appspot.com",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "320766490320",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:320766490320:web:5663190af641a1efced0d5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function testFirebase() {
  try {
    console.log("Attempting to register dummy user...");
    const email = "test_user_" + Date.now() + "@example.com";
    const password = "password123";
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    console.log("Auth success. UID: " + userCred.user.uid);
    
    console.log("Attempting to write to Firestore...");
    await setDoc(doc(db, "users", userCred.user.uid), {
      id: userCred.user.uid,
      name: "Test User",
      email: email
    });
    console.log("Firestore write success!");
  } catch (err) {
    console.error("Firebase Test Error:", err.code || err.message, err);
  }
}

testFirebase();
