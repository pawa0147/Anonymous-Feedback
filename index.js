import { auth, db } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    // 🔹 Step 1: Firebase Authentication
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCred.user.uid;

    // 🔹 Step 2: Check ADMIN role
    const adminSnap = await getDoc(doc(db, "admins", uid));

    if (adminSnap.exists()) {
      // ✅ ADMIN
      alert("✅ Welcome Admin");
      window.location.href = "admin-panel.html";
      return;
    }

    // 🔹 Step 3: Check STUDENT profile
    const studentSnap = await getDoc(doc(db, "students", uid));

    if (studentSnap.exists()) {
      // ✅ STUDENT
      alert("✅ Welcome Student");
      window.location.href = "profile.html";
      return;
    }

    // ❌ User exists in Auth but no role
    await signOut(auth);
    alert("❌ No role assigned. Contact administrator.");

  } catch (err) {
    alert(`❌ ${err.code}: ${err.message}`);
    console.error(err);
  }
});
