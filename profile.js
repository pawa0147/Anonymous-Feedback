import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

// ✅ SUBJECT LISTS
const THEORY_SUBJECTS = ["Maths", "DBMS", "OS", "CN", "Java"];
const LAB_SUBJECTS = ["DBMS Lab", "OS Lab", "CN Lab", "Java Lab", "Mini Project"];

// UI Elements
const pName = document.getElementById("pName");
const pRoll = document.getElementById("pRoll");
const pEmail = document.getElementById("pEmail");

const logoutBtn = document.getElementById("logoutBtn");
const theoryTab = document.getElementById("theoryTab");
const labTab = document.getElementById("labTab");

const sectionTitle = document.getElementById("sectionTitle");
const subjectGrid = document.getElementById("subjectGrid");

const feedbackBox = document.getElementById("feedbackBox");
const selectedSubject = document.getElementById("selectedSubject");
const closeFormBtn = document.getElementById("closeFormBtn");

const feedbackForm = document.getElementById("feedbackForm");
const ratingGroup = document.getElementById("ratingGroup");
const commentField = document.getElementById("comment");

let currentSection = "Theory";
let currentSubject = "";

// ✅ Offensive/Illegal Detection
const blockedWords = ["abuse", "idiot", "hate", "kill", "bomb", "terror", "rape", "porn"];

function containsBlockedWords(text) {
  const lower = text.toLowerCase();
  return blockedWords.some(word => lower.includes(word));
}

// ✅ Create Rating Buttons 1–5
function createRatingUI() {
  ratingGroup.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const label = document.createElement("label");
    label.innerHTML = `
      <input type="radio" name="rating" value="${i}" required />
      ${i}
    `;
    ratingGroup.appendChild(label);
  }
}
createRatingUI();

// ✅ Render subject buttons
function renderSubjects(list) {
  subjectGrid.innerHTML = "";
  list.forEach(sub => {
    const btn = document.createElement("button");
    btn.className = "subjectBtn";
    btn.type = "button";
    btn.innerText = sub;

    btn.addEventListener("click", () => {
      currentSubject = sub;
      selectedSubject.innerText = `${currentSection} • ${sub}`;
      feedbackBox.classList.remove("hidden");
    });

    subjectGrid.appendChild(btn);
  });
}

// Default load theory subjects
renderSubjects(THEORY_SUBJECTS);

// ✅ Tabs
theoryTab.addEventListener("click", () => {
  currentSection = "Theory";
  theoryTab.classList.add("active");
  labTab.classList.remove("active");
  sectionTitle.innerText = "Theory Subjects";
  feedbackBox.classList.add("hidden");
  renderSubjects(THEORY_SUBJECTS);
});

labTab.addEventListener("click", () => {
  currentSection = "Lab";
  labTab.classList.add("active");
  theoryTab.classList.remove("active");
  sectionTitle.innerText = "Lab Subjects";
  feedbackBox.classList.add("hidden");
  renderSubjects(LAB_SUBJECTS);
});

// ✅ Close feedback form
closeFormBtn.addEventListener("click", () => {
  feedbackBox.classList.add("hidden");
  feedbackForm.reset();
});

// ✅ Auth Guard + Load profile
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  pEmail.innerText = user.email;

  const snap = await getDoc(doc(db, "students", user.uid));
  if (snap.exists()) {
    const data = snap.data();
    pName.innerText = data.name;
    pRoll.innerText = data.roll;
  }
});

// ✅ Submit feedback
feedbackForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const rating = document.querySelector("input[name='rating']:checked")?.value;
  const comment = commentField.value.trim();

  if (!rating) {
    alert("⚠️ Please select a rating.");
    return;
  }

  const flagged = containsBlockedWords(comment);

  const user = auth.currentUser;
  if (!user) {
    alert("Session expired. Please login again.");
    window.location.href = "index.html";
    return;
  }

  // Load student data from Firestore (only for flagged case)
  const studentSnap = await getDoc(doc(db, "students", user.uid));
  const studentData = studentSnap.exists() ? studentSnap.data() : {};

  const payload = {
    createdAt: serverTimestamp(),
    section: currentSection,
    subject: currentSubject,
    rating: Number(rating),
    comment: comment,

    anonymous: !flagged,
    flagged: flagged,

    // ✅ Identity only if flagged
    identity: flagged ? { name: studentData.name, roll: studentData.roll, email: user.email } : null,

    // ✅ optional meta
    studentUid: user.uid
  };

  try {
    await addDoc(collection(db, "feedbacks"), payload);
    alert("✅ Feedback submitted!");
    feedbackForm.reset();
    feedbackBox.classList.add("hidden");
  } catch (err) {
    alert("❌ Error: " + err.message);
    console.error(err);
  }
});

// ✅ Logout
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});
