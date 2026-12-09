// admin-students.js - logic for admin/students.html
// Use cases: Edit Student, Delete Student.
// (Students register themselves, so the admin cannot add students here.)

// Only a logged-in admin may see this page
const user = Layout.requireRole("admin");

const list = document.getElementById("students-list");
let students = [];       // the students currently shown
let editingId = null;    // StudentID of the row being edited (or null)

if (user) {
  Layout.renderHeader(user, "students");
  loadStudents();
}

function showError(message) {
  const errorBox = document.getElementById("students-error");
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// A normal row: name, ID, email, Edit and Delete buttons
function renderRow(student) {
  return `
    <div class="list-item">
      <div>
        <div class="title">${Layout.escape(student.Name)}</div>
        <div class="muted">
          ${Layout.escape(student.StudentID)} &middot;
          ${Layout.escape(student.Email)} &middot;
          ${Layout.escape(student.Username)}
        </div>
      </div>
      <div class="actions">
        <button class="btn btn-small" data-action="edit" data-id="${Layout.escape(student.StudentID)}">Edit</button>
        <button class="btn btn-small btn-danger" data-action="delete" data-id="${Layout.escape(student.StudentID)}">Delete</button>
      </div>
    </div>`;
}

// A row being edited: input fields for name and email
function renderEditRow(student) {
  return `
    <div class="list-item">
      <div style="flex: 1;">
        <div class="muted">${Layout.escape(student.StudentID)} &middot; ${Layout.escape(student.Username)}</div>
        <div class="field">
          <label for="edit-name">Name</label>
          <input type="text" id="edit-name" value="${Layout.escape(student.Name)}">
        </div>
        <div class="field">
          <label for="edit-email">Email</label>
          <input type="email" id="edit-email" value="${Layout.escape(student.Email)}">
        </div>
        <div id="edit-error" class="field-error hidden"></div>
        <button class="btn btn-small btn-primary" data-action="save" data-id="${Layout.escape(student.StudentID)}">Save</button>
        <button class="btn btn-small" data-action="cancel">Cancel</button>
      </div>
    </div>`;
}

function render() {
  if (students.length === 0) {
    list.innerHTML = `<div class="empty">No students have registered yet.</div>`;
    return;
  }
  list.innerHTML = students
    .map(s => s.StudentID === editingId ? renderEditRow(s) : renderRow(s))
    .join("");
}

async function loadStudents() {
  try {
    students = await StudentApi.getStudents();
    render();
  } catch (error) {
    list.innerHTML = "";
    showError("Could not load students: " + error.message);
  }
}

// ---------- Edit Student ----------

async function saveStudent(studentId) {
  const name = document.getElementById("edit-name").value.trim();
  const email = document.getElementById("edit-email").value.trim();
  const errorBox = document.getElementById("edit-error");

  if (name === "") {
    errorBox.textContent = "Please enter a name.";
    errorBox.classList.remove("hidden");
    return;
  }
  if (!email.includes("@") || !email.includes(".")) {
    errorBox.textContent = "Please enter a valid email address.";
    errorBox.classList.remove("hidden");
    return;
  }

  try {
    await StudentApi.editStudent(studentId, { Name: name, Email: email });
    editingId = null;
    await loadStudents();
    Layout.showToast("Student updated.");
  } catch (error) {
    Layout.showToast(error.message, true);
  }
}

// ---------- Delete Student ----------

async function deleteStudent(studentId) {
  const sure = confirm("Delete this student and all of their feedback? This cannot be undone.");
  if (!sure) return;

  try {
    await StudentApi.deleteStudent(studentId);
    await loadStudents();
    Layout.showToast("Student deleted.");
  } catch (error) {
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
  if (action === "save") saveStudent(id);
  if (action === "delete") deleteStudent(id);
});