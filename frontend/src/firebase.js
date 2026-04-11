import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAYPLscWmBOJCy0_9eTt8OY5O4nW3qvNaQ",
  authDomain: "finai-auth.firebaseapp.com",
  projectId: "finai-auth",
  storageBucket: "finai-auth.firebasestorage.app",
  messagingSenderId: "677697723147",
  appId: "1:677697723147:web:13a309d6600bc61c65e00e"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);