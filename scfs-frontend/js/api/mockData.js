// mockData.js - sample data and a tiny fake database (saved in the browser).
// Field names follow the Data Design in the analysis document.
// Only used when API_CONFIG.USE_MOCK is true.

const MOCK_DEFAULT_DATA = {
  // Demo-only admin account (the Data Design has no Admin table yet)
  admins: [
    { Username: "admin", Password: "admin123", Name: "Admin" }
  ],
  students: [
    { StudentID: "S001", Name: "Sample Student", Email: "student@example.edu",
      Username: "student", Password: "student123" }
  ],
  categories: [
    { CategoryID: "C001", Name: "Facilities" },
    { CategoryID: "C002", Name: "Academic" },
    { CategoryID: "C003", Name: "Administration" }
  ],
  feedback: [
    { FeedbackID: "F001", StudentID: "S001", CategoryID: "C001",
      Title: "Projector in room B201 is broken",
      Description: "The projector turns off after a few minutes. (Example data)",
      File: "", Status: "In Progress", Date: "2026-12-01" }
  ],
  replies: [
    { ReplyID: "R001", FeedbackID: "F001",
      ReplyText: "A technician is scheduled to check it.", Date: "2026-12-02" }
  ]
};

const MockDB = {
  KEY: "scfs_mock_db",

  // Read the whole fake database (creates it on first use)
  load() {
    const saved = localStorage.getItem(this.KEY);
    if (saved) return JSON.parse(saved);
    const fresh = structuredClone(MOCK_DEFAULT_DATA);
    this.save(fresh);
    return fresh;
  },

  save(db) { localStorage.setItem(this.KEY, JSON.stringify(db)); },

  // Restore the sample data (run MockDB.reset() in the browser console)
  reset() { localStorage.removeItem(this.KEY); },

  // Next ID such as "F002": prefix + highest number + 1
  nextId(prefix, list, field) {
    const highest = list.reduce((max, row) => {
      return Math.max(max, parseInt(row[field].slice(prefix.length)) || 0);
    }, 0);
    return prefix + String(highest + 1).padStart(3, "0");
  },

  // Small delay so the mock behaves like a real network request
  delay(ms = 250) { return new Promise(resolve => setTimeout(resolve, ms)); },

  today() { return new Date().toISOString().slice(0, 10); }
};