// feedbackApi.js - Manage of Feedback (Add, Attach File, Edit, Delete) and viewing.
// Feedback objects returned to the UI also include CategoryName and StudentName.
// (In the real backend, a SQL JOIN can provide these.)

const FeedbackApi = {
  // Used inside this file only: add CategoryName and StudentName to a feedback row
  _withNames(db, f) {
    const category = db.categories.find(c => c.CategoryID === f.CategoryID);
    const student = db.students.find(s => s.StudentID === f.StudentID);
    return {
      ...f,
      CategoryName: category ? category.Name : "",
      StudentName: student ? student.Name : ""
    };
  },

  // Newest first
  _sortNewest(list) {
    return list.sort((a, b) => b.Date.localeCompare(a.Date) || b.FeedbackID.localeCompare(a.FeedbackID));
  },

  // View Feedback History: one student's feedback
  async getFeedbackHistory(studentId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/feedback/history.php?StudentID=" + encodeURIComponent(studentId));
    await MockDB.delay();
    const db = MockDB.load();
    const mine = db.feedback.filter(f => f.StudentID === studentId);
    return this._sortNewest(mine).map(f => this._withNames(db, f));
  },

  // Admin: all feedback
  async getAllFeedback() {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/feedback/list.php");
    await MockDB.delay();
    const db = MockDB.load();
    return this._sortNewest([...db.feedback]).map(f => this._withNames(db, f));
  },

  // View Feedback: one feedback by ID
  async getFeedback(feedbackId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/feedback/view.php?FeedbackID=" + encodeURIComponent(feedbackId));
    await MockDB.delay();
    const db = MockDB.load();
    const feedback = db.feedback.find(f => f.FeedbackID === feedbackId);
    if (!feedback) throw new Error("Feedback not found.");
    return this._withNames(db, feedback);
  },

  // Add Feedback: { StudentID, CategoryID, Title, Description }. Returns the new feedback.
  async addFeedback(data) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/feedback/add.php", data);
    await MockDB.delay();
    const db = MockDB.load();
    const feedback = {
      FeedbackID: MockDB.nextId("F", db.feedback, "FeedbackID"),
      StudentID: data.StudentID,
      CategoryID: data.CategoryID,
      Title: data.Title,
      Description: data.Description,
      File: "",
      Status: "Submitted",
      Date: MockDB.today()
    };
    db.feedback.push(feedback);
    MockDB.save(db);
    return feedback;
  },

  // Attach File: one optional file per feedback.
  // Mock mode only stores the file NAME. Real mode uploads the file.
  async attachFile(feedbackId, file) {
    if (!API_CONFIG.USE_MOCK) {
      const form = new FormData();
      form.append("FeedbackID", feedbackId);
      form.append("File", file);
      return apiRequest("POST", "/feedback/attach.php", form);
    }
    await MockDB.delay();
    const db = MockDB.load();
    const feedback = db.feedback.find(f => f.FeedbackID === feedbackId);
    if (!feedback) throw new Error("Feedback not found.");
    feedback.File = file.name;
    MockDB.save(db);
    return { message: "File attached" };
  },

  // Admin: Edit Feedback { CategoryID, Title, Description }
  async editFeedback(feedbackId, data) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/feedback/edit.php", { FeedbackID: feedbackId, ...data });
    await MockDB.delay();
    const db = MockDB.load();
    const feedback = db.feedback.find(f => f.FeedbackID === feedbackId);
    if (!feedback) throw new Error("Feedback not found.");
    feedback.CategoryID = data.CategoryID;
    feedback.Title = data.Title;
    feedback.Description = data.Description;
    MockDB.save(db);
    return { message: "Updated" };
  },

  // Admin: Delete Feedback (its replies are removed too)
  async deleteFeedback(feedbackId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/feedback/delete.php", { FeedbackID: feedbackId });
    await MockDB.delay();
    const db = MockDB.load();
    db.feedback = db.feedback.filter(f => f.FeedbackID !== feedbackId);
    db.replies = db.replies.filter(r => r.FeedbackID !== feedbackId);
    MockDB.save(db);
    return { message: "Deleted" };
  }
};