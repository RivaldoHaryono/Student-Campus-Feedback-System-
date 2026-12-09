// history.js - logic for student/history.html
// Use case: View Feedback History

// Only a logged-in student may see this page
const user = Layout.requireRole("student");

if (user) {
  Layout.renderHeader(user, "history");
  loadHistory();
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
          ${Layout.escape(feedback.Date)}
        </div>
      </div>
      <div class="actions">
        <span class="status ${statusClass(feedback.Status)}">${Layout.escape(feedback.Status)}</span>
        <a class="btn btn-small" href="feedback-detail.html?id=${encodeURIComponent(feedback.FeedbackID)}">View</a>
      </div>
    </div>`;
}

async function loadHistory() {
  const list = document.getElementById("history-list");
  const errorBox = document.getElementById("history-error");

  try {
    const items = await FeedbackApi.getFeedbackHistory(user.id);

    if (items.length === 0) {
      list.innerHTML = `
        <div class="empty">
          You have not submitted any feedback yet.
          <a href="add-feedback.html">Add feedback</a>
        </div>`;
      return;
    }

    list.innerHTML = items.map(renderItem).join("");
  } catch (error) {
    list.innerHTML = "";
    errorBox.textContent = "Could not load your feedback: " + error.message;
    errorBox.classList.remove("hidden");
  }
}