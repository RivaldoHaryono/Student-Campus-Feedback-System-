// register.js - logic for register.html (Student Registration)

const form = document.getElementById("register-form");
const errorBox = document.getElementById("form-error");
const registerButton = document.getElementById("register-button");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// "Data Student Valid?" step of the activity diagram.
// Returns an error message, or "" if everything is valid.
function validate(data) {
  if (data.StudentID === "") return "Please enter your Student ID.";
  if (data.Name === "") return "Please enter your name.";
  if (data.Email === "") return "Please enter your email.";
  if (!data.Email.includes("@") || !data.Email.includes(".")) return "Please enter a valid email address.";
  if (data.Username === "") return "Please enter a username.";
  if (data.Password.length < 6) return "Password must be at least 6 characters.";
  return "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.classList.add("hidden");

  const data = {
    StudentID: document.getElementById("student-id").value.trim(),
    Name: document.getElementById("name").value.trim(),
    Email: document.getElementById("email").value.trim(),
    Username: document.getElementById("username").value.trim(),
    Password: document.getElementById("password").value
  };

  const problem = validate(data);
  if (problem !== "") {
    showError(problem);
    return;
  }

  registerButton.disabled = true;
  try {
    await StudentApi.register(data);
    window.location.href = "index.html?registered=1";
  } catch (error) {
    showError(error.message);
    registerButton.disabled = false;
  }
});