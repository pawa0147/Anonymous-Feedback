import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const roll = document.getElementById("roll").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);

    // ✅ Save profile in Firestore
    await setDoc(doc(db, "students", userCred.user.uid), {
      name,
      roll,
      email,
      createdAt: new Date().toISOString()
    });

    alert("✅ Registration successful!");
    window.location.href = "profile.html";

  } catch (err) {
    alert("❌ " + err.message);
    console.error(err);
  }
});
