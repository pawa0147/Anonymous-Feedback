import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-auth.js";
import { collection, getDocs, query, orderBy, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

const tableBody = document.getElementById("feedbackTableBody");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");
const refreshBtn = document.getElementById("refreshBtn");
const searchInput = document.getElementById("searchInput");

// ✅ Format timestamp safely
function formatTime(ts) {
  if (!ts) return "—";
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return "—";
  }
}

// ✅ Render feedback rows
function renderRows(feedbacks) {
  tableBody.innerHTML = "";

  if (feedbacks.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="8">No feedbacks found.</td></tr>`;
    return;
  }

  feedbacks.forEach((fb, index) => {
    const person = `Person ${index + 1}`;
    const statusTag = fb.flagged
      ? `<span class="tag red">FLAGGED</span>`
      : `<span class="tag green">ANONYMOUS</span>`;

    // ✅ Reveal identity only if flagged
    const identityText = fb.flagged && fb.identity
      ? `<b>${fb.identity.name}</b><br/>Roll: ${fb.identity.roll}<br/>${fb.identity.email ?? ""}`
      : "Hidden";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><b>${person}</b></td>
      <td>${fb.section ?? "—"}</td>
      <td>${fb.subject ?? "—"}</td>
      <td>${fb.rating ?? "—"}</td>
      <td>${fb.comment ? fb.comment : "—"}</td>
      <td>${statusTag}</td>
      <td>${identityText}</td>
      <td>${formatTime(fb.createdAt)}</td>
    `;
    tableBody.appendChild(tr);
  });
}

// ✅ Load feedbacks from Firestore
async function loadFeedbacks() {
  tableBody.innerHTML = `<tr><td colspan="8">Loading feedbacks...</td></tr>`;

  try {
    const q = query(collection(db, "feedbacks"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    let feedbacks = [];
    snap.forEach(docu => feedbacks.push(docu.data()));

    // ✅ Search filter
    const keyword = searchInput.value.trim().toLowerCase();
    if (keyword) {
      feedbacks = feedbacks.filter(f =>
        (f.subject || "").toLowerCase().includes(keyword) ||
        (f.comment || "").toLowerCase().includes(keyword) ||
        (f.section || "").toLowerCase().includes(keyword)
      );
    }

    renderRows(feedbacks);

  } catch (err) {
    console.error(err);
    tableBody.innerHTML = `<tr><td colspan="8">❌ Failed to load feedbacks.</td></tr>`;
  }
}

// ✅ Ensure admin access
async function checkAdminAccess(user) {
  const adminSnap = await getDoc(doc(db, "admins", user.uid));
  return adminSnap.exists();
}

// ✅ Auth Guard
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const isAdmin = await checkAdminAccess(user);
  if (!isAdmin) {
    alert("❌ Access denied. Admin only.");
    await signOut(auth);
    window.location.href = "index.html";
    return;
  }

  loadFeedbacks();
});

// ✅ Refresh button
refreshBtn.addEventListener("click", () => {
  loadFeedbacks();
});

// ✅ Search
searchInput.addEventListener("input", () => {
  loadFeedbacks();
});

// ✅ Logout
adminLogoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});
