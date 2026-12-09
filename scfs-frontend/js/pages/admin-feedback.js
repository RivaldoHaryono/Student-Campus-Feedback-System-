// admin-feedback.js - logic for admin/feedback.html
// Shows all feedback submitted by students.

// Only a logged-in admin may see this page
const user = Layout.requireRole("admin");

if (user) {
  Layout.renderHeader(user, "feedback");
  loadFeedback();

  // Coming back from a delete on the detail page
  if (new URLSearchParams(window.location.search).get("deleted") === "1") {
    Layout.showToast("Feedback deleted.");
  }
}

// "In Progress" becomes "in-progress" (matches the CSS class)
function statusClass(status) {
  return status.toLowerCase().replace(" ", "-");
}

function renderItem(feedback) {
  return `
    <div class="list-item">
      <div>
        <div class="title">${Layout.escape(feedback.Title)}</div>
        <div class="muted">
          ${Layout.escape(feedback.FeedbackID)} &middot;
          ${Layout.escape(feedback.CategoryName)} &middot;
          ${Layout.escape(feedback.Date)} &middot;
          ${Layout.escape(feedback.StudentName)}
        </div>
      </div>
      <div class="actions">
        <span class="status ${statusClass(feedback.Status)}">${Layout.escape(feedback.Status)}</span>
        <a class="btn btn-small" href="feedback-detail.html?id=${encodeURIComponent(feedback.FeedbackID)}">View</a>
      </div>
    </div>`;
}

async function loadFeedback() {
  const list = document.getElementById("feedback-list");
  const errorBox = document.getElementById("list-error");

  try {
    const items = await FeedbackApi.getAllFeedback();

    if (items.length === 0) {
      list.innerHTML = `<div class="empty">No feedback has been submitted yet.</div>`;
      return;
    }

    list.innerHTML = items.map(renderItem).join("");
  } catch (error) {
    list.innerHTML = "";
    errorBox.textContent = "Could not load feedback: " + error.message;
    errorBox.classList.remove("hidden");
  }
}