// admin-feedback-detail.js - logic for admin/feedback-detail.html
// Use cases: View Feedback, Update Status Progress, Reply Feedback,
//            Edit Feedback, Delete Feedback.
// The page address looks like: feedback-detail.html?id=F001

// Only a logged-in admin may see this page
const user = Layout.requireRole("admin");

const feedbackId = new URLSearchParams(window.location.search).get("id");
let currentFeedback = null;   // the feedback being shown

if (user) {
  Layout.renderHeader(user, "feedback");
  loadPage();
}

function showError(message) {
  const errorBox = document.getElementById("detail-error");
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// ---------- Showing the feedback ----------

// Steps up to the current status are highlighted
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

function renderDetail(feedback, replies) {
  const attachment = feedback.File
    ? `<p class="muted">Attachment: ${Layout.escape(feedback.File)}</p>`
    : "";

  document.getElementById("detail").innerHTML = `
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

  document.getElementById("status").value = feedback.Status;
}

// Load the newest data from the API and redraw the detail panel
async function refresh() {
  const [feedback, replies] = await Promise.all([
    FeedbackApi.getFeedback(feedbackId),
    ReplyApi.getReplies(feedbackId)
  ]);
  currentFeedback = feedback;
  renderDetail(feedback, replies);
}

// ---------- Page start ----------

async function loadPage() {
  if (!feedbackId) {
    showError("No feedback was selected. Please go back and choose one.");
    return;
  }

  try {
    // Fill the dropdowns first
    const categories = await CategoryApi.getCategories();
    document.getElementById("edit-category").innerHTML = categories
      .map(c => `<option value="${Layout.escape(c.CategoryID)}">${Layout.escape(c.Name)}</option>`)
      .join("");
    document.getElementById("status").innerHTML = STATUSES
      .map(s => `<option value="${s}">${s}</option>`)
      .join("");

    await refresh();
    document.getElementById("content").classList.remove("hidden");

    setupStatusForm();
    setupReplyForm();
    setupEditForm();
    setupDelete();
  } catch (error) {
    showError(error.message);
  }
}

// ---------- Update Status Progress ----------

function setupStatusForm() {
  const form = document.getElementById("status-form");
  const button = document.getElementById("status-button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    try {
      const status = document.getElementById("status").value;
      await ReplyApi.updateStatusProgress(feedbackId, status);
      await refresh();
      Layout.showToast("Status updated to " + status + ".");
    } catch (error) {
      Layout.showToast(error.message, true);
    }
    button.disabled = false;
  });
}

// ---------- Reply Feedback ----------

function setupReplyForm() {
  const form = document.getElementById("reply-form");
  const button = document.getElementById("reply-button");
  const textBox = document.getElementById("reply-text");
  const errorBox = document.getElementById("reply-error");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorBox.classList.add("hidden");

    const text = textBox.value.trim();
    if (text === "") {
      errorBox.textContent = "Please write a reply first.";
      errorBox.classList.remove("hidden");
      return;
    }

    button.disabled = true;
    try {
      await ReplyApi.replyFeedback(feedbackId, text);
      textBox.value = "";
      await refresh();
      Layout.showToast("Reply sent.");
    } catch (error) {
      Layout.showToast(error.message, true);
    }
    button.disabled = false;
  });
}

// ---------- Edit Feedback ----------

function setupEditForm() {
  const editPanel = document.getElementById("edit-panel");
  const form = document.getElementById("edit-form");
  const saveButton = document.getElementById("edit-save");

  // Open the form with the current values filled in
  document.getElementById("edit-button").addEventListener("click", () => {
    document.getElementById("edit-category").value = currentFeedback.CategoryID;
    document.getElementById("edit-title").value = currentFeedback.Title;
    document.getElementById("edit-description").value = currentFeedback.Description;
    editPanel.classList.remove("hidden");
  });

  document.getElementById("edit-cancel").addEventListener("click", () => {
    editPanel.classList.add("hidden");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = {
      CategoryID: document.getElementById("edit-category").value,
      Title: document.getElementById("edit-title").value.trim(),
      Description: document.getElementById("edit-description").value.trim()
    };

    if (data.Title === "" || data.Description === "") {
      Layout.showToast("Title and description cannot be empty.", true);
      return;
    }

    saveButton.disabled = true;
    try {
      await FeedbackApi.editFeedback(feedbackId, data);
      await refresh();
      editPanel.classList.add("hidden");
      Layout.showToast("Feedback updated.");
    } catch (error) {
      Layout.showToast(error.message, true);
    }
    saveButton.disabled = false;
  });
}

// ---------- Delete Feedback ----------

function setupDelete() {
  document.getElementById("delete-button").addEventListener("click", async () => {
    const sure = confirm("Delete this feedback and all its replies? This cannot be undone.");
    if (!sure) return;

    try {
      await FeedbackApi.deleteFeedback(feedbackId);
      window.location.href = "feedback.html?deleted=1";
    } catch (error) {
      Layout.showToast(error.message, true);
    }
  });
}