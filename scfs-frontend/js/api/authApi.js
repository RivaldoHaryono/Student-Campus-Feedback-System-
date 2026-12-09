// authApi.js - login, logout, current user.
// The logged-in user is kept in sessionStorage as { role, id, name }.

const AuthApi = {
  // Returns { role: "student" | "admin", id, name }
  async login(username, password) {
    if (!API_CONFIG.USE_MOCK) {
      const user = await apiRequest("POST", "/auth/login.php", { username, password });
      sessionStorage.setItem("scfs_user", JSON.stringify(user));
      return user;
    }

    await MockDB.delay();
    const db = MockDB.load();
    let user = null;

    const admin = db.admins.find(a => a.Username === username && a.Password === password);
    const student = db.students.find(s => s.Username === username && s.Password === password);
    if (admin) user = { role: "admin", id: admin.Username, name: admin.Name };
    if (student) user = { role: "student", id: student.StudentID, name: student.Name };

    if (!user) throw new Error("Invalid username or password.");
    sessionStorage.setItem("scfs_user", JSON.stringify(user));
    return user;
  },

  async logout() {
    if (!API_CONFIG.USE_MOCK) {
      try { await apiRequest("POST", "/auth/logout.php"); } catch (e) { /* ignore */ }
    }
    sessionStorage.removeItem("scfs_user");
  },

  // Returns the logged-in user, or null (not async, reads the saved session)
  getCurrentUser() {
    const saved = sessionStorage.getItem("scfs_user");
    return saved ? JSON.parse(saved) : null;
  }
};