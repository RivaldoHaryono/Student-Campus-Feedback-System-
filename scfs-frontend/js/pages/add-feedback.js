// add-feedback.js - logic for student/add-feedback.html
// Flow from the activity diagram: select category > fill form > attach file (optional) > submit

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// Only a logged-in student may see this page
const user = Layout.requireRole("student");

if (user) {
  Layout.renderHeader(user, "add");
  loadCategories();
  setupForm();
}

const errorBox = document.getElementById("form-error");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// Select Category: fill the dropdown
async function loadCategories() {
  const select = document.getElementById("category");
  try {
    const categories = await CategoryApi.getCategories();
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category.CategoryID;
      option.textContent = category.Name;
      select.appendChild(option);
    });
    if (categories.length === 0) {
      showError("No categories are available yet. Please contact the admin.");
      document.getElementById("submit-button").disabled = true;
    }
  } catch (error) {
    showError("Could not load categories: " + error.message);
  }
}

// "Data Feedback Valid?" step of the activity diagram
function validate(categoryId, title, description, file) {
  if (categoryId === "") return "Please select a category.";
  if (title === "") return "Please enter a title.";
  if (description === "") return "Please enter a description.";
  if (file && file.size > MAX_FILE_SIZE) return "The file is too large (maximum 5 MB).";
  return "";
}

function setupForm() {
  const form = document.getElementById("feedback-form");
  const submitButton = document.getElementById("submit-button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorBox.classList.add("hidden");

    const categoryId = document.getElementById("category").value;
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const file = document.getElementById("file").files[0]; // undefined if no file

    const problem = validate(categoryId, title, description, file);
    if (problem !== "") {
      showError(problem);
      return;
    }

    submitButton.disabled = true;
    try {
      // Step 1: Add Feedback
      const feedback = await FeedbackApi.addFeedback({
        StudentID: user.id,
        CategoryID: categoryId,
        Title: title,
        Description: description
      });

      // Step 2: Attach File (only if the student chose one)
      if (file) {
        await FeedbackApi.attachFile(feedback.FeedbackID, file);
      }

      form.reset();
      Layout.showToast("Feedback submitted (" + feedback.FeedbackID + ").");
    } catch (error) {
      showError(error.message);
    }
    submitButton.disabled = false;
  });
}