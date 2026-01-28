// app.js (ES Module)

// ✅ Firebase SDK imports (Vanilla JS CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

// ✅ Your Firebase config (✅ Added your real config)
const firebaseConfig = {
  apiKey: "AIzaSyCw9U5rbjYEFXxiEmjzhYwvDS7tjDMGuho",
  authDomain: "anonymous-feedback-ca89d.firebaseapp.com",
  projectId: "anonymous-feedback-ca89d",
  storageBucket: "anonymous-feedback-ca89d.firebasestorage.app",
  messagingSenderId: "25813647775",
  appId: "1:25813647775:web:ed86c8e3b2eccf73e53daa",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ====== Screen Elements ======
const entryScreen = document.getElementById("entryScreen");
const feedbackScreen = document.getElementById("feedbackScreen");
const confirmationScreen = document.getElementById("confirmationScreen");

const entryForm = document.getElementById("entryForm");
const feedbackForm = document.getElementById("feedbackForm");

const profileName = document.getElementById("profileName");
const profileRoll = document.getElementById("profileRoll");
const profileCourse = document.getElementById("profileCourse");

const backBtn = document.getElementById("backBtn");
const newFeedbackBtn = document.getElementById("newFeedbackBtn");

// ====== Store student profile temporarily (client-side) ======
let studentProfile = {
  name: "",
  roll: "",
  course: "",
};

// ====== Rating Questions Setup ======
const ratingContainers = document.querySelectorAll(".rating");
const ratingState = {}; // store ratings like { theory_teachingQuality: 4, lab_resources: 5 }

// Generate rating scale 1-5 for each question
ratingContainers.forEach((container) => {
  const key = container.dataset.question;
  ratingState[key] = null;

  for (let i = 1; i <= 5; i++) {
    const label = document.createElement("label");
    label.innerHTML = `
      <input type="radio" name="${key}" value="${i}" required />
      ${i}
    `;
    container.appendChild(label);
  }

  container.addEventListener("change", (e) => {
    ratingState[key] = Number(e.target.value);
  });
});

// ====== Offensive/Illegal Detection (Demo List) ======
const blockedWords = [
  "abuse",
  "idiot",
  "hate",
  "kill",
  "bomb",
  "terror",
  "suicide",
  "murder",
  "attack",
  "rape",
  "porn",
];

function containsBlockedWords(text) {
  const lower = text.toLowerCase();
  return blockedWords.some((word) => lower.includes(word));
}

// ====== Screen switching helper ======
function showScreen(screen) {
  [entryScreen, feedbackScreen, confirmationScreen].forEach((s) =>
    s.classList.remove("active")
  );
  screen.classList.add("active");
}

// ✅ Check if all ratings selected
function areAllRatingsFilled() {
  return Object.values(ratingState).every((val) => val !== null);
}

// ====== Entry Form Submit ======
entryForm.addEventListener("submit", (e) => {
  e.preventDefault();

  studentProfile.name = document.getElementById("studentName").value.trim();
  studentProfile.roll = document.getElementById("rollNumber").value.trim();
  studentProfile.course = document.getElementById("courseSelection").value;

  // Fill profile pane (left 1/4)
  profileName.textContent = studentProfile.name;
  profileRoll.textContent = studentProfile.roll;
  profileCourse.textContent = studentProfile.course;

  showScreen(feedbackScreen);
});

// ====== Back Button ======
backBtn.addEventListener("click", () => {
  showScreen(entryScreen);
});

// ====== Feedback Submission ======
feedbackForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  // ✅ Validate all ratings
  if (!areAllRatingsFilled()) {
    alert("⚠️ Please select all ratings (1–5) before submitting.");
    return;
  }

  const theoryComment = document.getElementById("theoryComment").value.trim();
  const labComment = document.getElementById("labComment").value.trim();

  const combinedComment = `${theoryComment} ${labComment}`.trim();
  const isFlagged = containsBlockedWords(combinedComment);

  // ✅ Copy ratings snapshot (important)
  const ratingsSnapshot = { ...ratingState };

  // Prepare payload
  const payload = {
    createdAt: serverTimestamp(),
    courseSelected: studentProfile.course,

    // ✅ Feedback is anonymous by default
    anonymous: !isFlagged,
    flagged: isFlagged,

    // ✅ Store identity ONLY IF flagged
    identity: isFlagged
      ? { name: studentProfile.name, roll: studentProfile.roll }
      : null,

    ratings: ratingsSnapshot,

    comments: {
      theory: theoryComment,
      lab: labComment,
    },
  };

  try {
    await addDoc(collection(db, "feedbacks"), payload);

    // ✅ Clear form and go confirmation
    feedbackForm.reset();
    Object.keys(ratingState).forEach((k) => (ratingState[k] = null));

    showScreen(confirmationScreen);
  } catch (error) {
    alert("❌ Error submitting feedback. Please try again.");
    console.error(error);
  }
});

// ====== New Feedback Button ======
newFeedbackBtn.addEventListener("click", () => {
  // Reset profile
  studentProfile = { name: "", roll: "", course: "" };

  entryForm.reset();
  showScreen(entryScreen);
});
