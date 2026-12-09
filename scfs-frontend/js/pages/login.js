// login.js - logic for index.html (Login)

const form = document.getElementById("login-form");
const errorBox = document.getElementById("form-error");
const loginButton = document.getElementById("login-button");

// Go to the right area for the user's role
function goToHome(user) {
  const page = user.role === "admin" ? "admin/feedback.html" : "student/add-feedback.html";
  window.location.href = Layout.ROOT + page;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// Already logged in? Skip the login page.
const currentUser = AuthApi.getCurrentUser();
if (currentUser) goToHome(currentUser);

// Coming from the register page
if (new URLSearchParams(window.location.search).get("registered") === "1") {
  Layout.showToast("Registration successful. Please log in.");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.classList.add("hidden");

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (username === "" || password === "") {
    showError("Please enter your username and password.");
    return;
  }

  loginButton.disabled = true;
  try {
    const user = await AuthApi.login(username, password);
    goToHome(user);
  } catch (error) {
    showError(error.message);
    loginButton.disabled = false;
  }
});