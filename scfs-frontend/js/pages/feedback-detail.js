// feedback-detail.js - logic for student/feedback-detail.html
// Use cases: View Feedback, View Progress, and the admin replies.
// The page address looks like: feedback-detail.html?id=F001

// Only a logged-in student may see this page
const user = Layout.requireRole("student");

if (user) {
  Layout.renderHeader(user, "history");
  loadDetail();
}

function showError(message) {
  const errorBox = document.getElementById("detail-error");
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// Progress bar: steps up to the current status are highlighted.
// Submitted = 1 step, In Progress = 2 steps, Resolved = 3 steps.
function renderProgress(status) {
  const current = STATUSES.indexOf(status);
  return STATUSES.map((name, index) => {
    const done = index <= current ? " done" : "";
    return `<div class="progress-step${done}">${name}</div>`;
  }).join("");
}

function renderReplies(replies) {
  if (replies.length === 0) {
    return `<p class="muted">No replies yet.</p>`;
  }
  return replies.map(reply => `
    <div class="reply">
      <div>${Layout.escape(reply.ReplyText)}</div>
      <div class="muted">Admin &middot; ${Layout.escape(reply.Date)}</div>
    </div>`).join("");
}

async function loadDetail() {
  const feedbackId = new URLSearchParams(window.location.search).get("id");
  if (!feedbackId) {
    showError("No feedback was selected. Please go back and choose one.");
    return;
  }

  try {
    // Load the feedback and its replies at the same time
    const [feedback, replies] = await Promise.all([
      FeedbackApi.getFeedback(feedbackId),
      ReplyApi.getReplies(feedbackId)
    ]);

    // A student may only open their own feedback
    if (feedback.StudentID !== user.id) {
      showError("You do not have access to this feedback.");
      return;
    }

    const attachment = feedback.File
      ? `<p class="muted">Attachment: ${Layout.escape(feedback.File)}</p>`
      : "";

    const detail = document.getElementById("detail");
    detail.innerHTML = `
      <h2>${Layout.escape(feedback.Title)}</h2>
      <p class="muted">
        ${Layout.escape(feedback.FeedbackID)} &middot;
        ${Layout.escape(feedback.CategoryName)} &middot;
        ${Layout.escape(feedback.Date)} &middot;
        ${Layout.escape(feedback.StudentName)}
      </p>

      <div class="progress">${renderProgress(feedback.Status)}</div>

      <p>${Layout.escape(feedback.Description)}</p>
      ${attachment}

      <h3>Replies</h3>
      ${renderReplies(replies)}`;
    detail.classList.remove("hidden");
  } catch (error) {
    showError(error.message);
  }
}