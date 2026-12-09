// admin-categories.js - logic for admin/categories.html
// Use cases: Add Category, Edit Category, Delete Category.

// Only a logged-in admin may see this page
const user = Layout.requireRole("admin");

const list = document.getElementById("categories-list");
let categories = [];     // the categories currently shown
let editingId = null;    // CategoryID of the row being edited (or null)

if (user) {
  Layout.renderHeader(user, "categories");
  loadCategories();
  setupAddForm();
}

function showError(message) {
  const errorBox = document.getElementById("categories-error");
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// A normal row: name, Edit and Delete buttons
function renderRow(category) {
  return `
    <div class="list-item">
      <div class="title">${Layout.escape(category.Name)}</div>
      <div class="actions">
        <button class="btn btn-small" data-action="edit" data-id="${Layout.escape(category.CategoryID)}">Edit</button>
        <button class="btn btn-small btn-danger" data-action="delete" data-id="${Layout.escape(category.CategoryID)}">Delete</button>
      </div>
    </div>`;
}

// A row being edited: one input field
function renderEditRow(category) {
  return `
    <div class="list-item">
      <div style="flex: 1;">
        <div class="field">
          <label for="edit-name">Category name</label>
          <input type="text" id="edit-name" maxlength="50" value="${Layout.escape(category.Name)}">
        </div>
        <div id="edit-error" class="field-error hidden"></div>
        <button class="btn btn-small btn-primary" data-action="save" data-id="${Layout.escape(category.CategoryID)}">Save</button>
        <button class="btn btn-small" data-action="cancel">Cancel</button>
      </div>
    </div>`;
}

function render() {
  if (categories.length === 0) {
    list.innerHTML = `<div class="empty">No categories yet. Add the first one above.</div>`;
    return;
  }
  list.innerHTML = categories
    .map(c => c.CategoryID === editingId ? renderEditRow(c) : renderRow(c))
    .join("");
}

async function loadCategories() {
  try {
    categories = await CategoryApi.getCategories();
    render();
  } catch (error) {
    list.innerHTML = "";
    showError("Could not load categories: " + error.message);
  }
}

// Case-insensitive check so "facilities" and "Facilities" count as the same
function nameExists(name, ignoreId) {
  return categories.some(c =>
    c.CategoryID !== ignoreId && c.Name.toLowerCase() === name.toLowerCase());
}

// ---------- Add Category ----------

function setupAddForm() {
  const form = document.getElementById("add-form");
  const input = document.getElementById("new-name");
  const button = document.getElementById("add-button");
  const errorBox = document.getElementById("add-error");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorBox.classList.add("hidden");

    const name = input.value.trim();
    let problem = "";
    if (name === "") problem = "Please enter a category name.";
    else if (nameExists(name, null)) problem = "This category already exists.";

    if (problem !== "") {
      errorBox.textContent = problem;
      errorBox.classList.remove("hidden");
      return;
    }

    button.disabled = true;
    try {
      await CategoryApi.addCategory(name);
      input.value = "";
      await loadCategories();
      Layout.showToast("Category added.");
    } catch (error) {
      Layout.showToast(error.message, true);
    }
    button.disabled = false;
  });
}

// ---------- Edit Category ----------

async function saveCategory(categoryId) {
  const name = document.getElementById("edit-name").value.trim();
  const errorBox = document.getElementById("edit-error");

  let problem = "";
  if (name === "") problem = "Please enter a category name.";
  else if (nameExists(name, categoryId)) problem = "This category already exists.";

  if (problem !== "") {
    errorBox.textContent = problem;
    errorBox.classList.remove("hidden");
    return;
  }

  try {
    await CategoryApi.editCategory(categoryId, name);
    editingId = null;
    await loadCategories();
    Layout.showToast("Category updated.");
  } catch (error) {
    Layout.showToast(error.message, true);
  }
}

// ---------- Delete Category ----------

async function deleteCategory(categoryId) {
  const sure = confirm("Delete this category?");
  if (!sure) return;

  try {
    await CategoryApi.deleteCategory(categoryId);
    await loadCategories();
    Layout.showToast("Category deleted.");
  } catch (error) {
    // For example: the category is still used by existing feedback
    Layout.showToast(error.message, true);
  }
}

// ---------- Button clicks (one listener for the whole list) ----------

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "edit") { editingId = id; render(); }
  if (action === "cancel") { editingId = null; render(); }
  if (action === "save") saveCategory(id);
  if (action === "delete") deleteCategory(id);
});