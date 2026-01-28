import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCw9U5rbjYEFXxiEmjzhYwvDS7tjDMGuho",
  authDomain: "anonymous-feedback-ca89d.firebaseapp.com",
  projectId: "anonymous-feedback-ca89d",
  storageBucket: "anonymous-feedback-ca89d.firebasestorage.app",
  messagingSenderId: "25813647775",
  appId: "1:25813647775:web:ed86c8e3b2eccf73e53daa"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
