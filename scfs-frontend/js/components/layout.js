// layout.js - shared page parts: header, tabs, page guard, toast.
// Each page needs <body data-root="..."> so links work from any folder:
//   index.html and register.html  ->  data-root=""
//   pages inside student/ or admin/  ->  data-root="../"

const Layout = {
  ROOT: document.body.dataset.root || "",

  tabs: {
    student: [
      { key: "add",     label: "Add feedback",        href: "student/add-feedback.html" },
      { key: "history", label: "History and progress", href: "student/history.html" }
    ],
    admin: [
      { key: "feedback",   label: "Feedback",   href: "admin/feedback.html" },
      { key: "students",   label: "Students",   href: "admin/students.html" },
      { key: "categories", label: "Categories", href: "admin/categories.html" }
    ]
  },

  // Page guard: only let the right role in, otherwise go to the login page.
  // Returns the user, or null (and redirects).
  requireRole(role) {
    const user = AuthApi.getCurrentUser();
    if (!user || user.role !== role) {
      window.location.href = this.ROOT + "index.html";
      return null;
    }
    return user;
  },

  // Draw the header into <div id="app-header"></div>
  // activeKey = which tab is highlighted, e.g. "add"
  renderHeader(user, activeKey) {
    const tabLinks = this.tabs[user.role].map(tab => {
      const active = tab.key === activeKey ? " active" : "";
      return `<a class="${active.trim()}" href="${this.ROOT + tab.href}">${tab.label}</a>`;
    }).join("");

    document.getElementById("app-header").innerHTML = `
      <header class="site-header">
        <div class="container top-row">
          <span class="brand">Student Campus Feedback System</span>
          <span class="user-info">
            <span>${this.escape(user.name)}</span>
            <button class="btn btn-small" id="logout-button">Logout</button>
          </span>
        </div>
        <div class="container"><nav class="tabs">${tabLinks}</nav></div>
      </header>`;

    document.getElementById("logout-button").addEventListener("click", async () => {
      await AuthApi.logout();
      window.location.href = this.ROOT + "index.html";
    });
  },

  // Short message at the bottom of the screen
  showToast(message, isError = false) {
    const old = document.querySelector(".toast");
    if (old) old.remove();

    const toast = document.createElement("div");
    toast.className = "toast" + (isError ? " error" : "");
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  },

  // Make text safe before putting it into HTML
  escape(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }
};