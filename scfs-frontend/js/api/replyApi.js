// replyApi.js - Replies and status progress (View Progress, Update Status, Reply).

const ReplyApi = {
  // Replies of one feedback, oldest first
  async getReplies(feedbackId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/replies/list.php?FeedbackID=" + encodeURIComponent(feedbackId));
    await MockDB.delay(150);
    return MockDB.load().replies
      .filter(r => r.FeedbackID === feedbackId)
      .sort((a, b) => a.Date.localeCompare(b.Date) || a.ReplyID.localeCompare(b.ReplyID));
  },

  // Admin: Update Status Progress. status = "Submitted" | "In Progress" | "Resolved"
  async updateStatusProgress(feedbackId, status) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/replies/status.php", { FeedbackID: feedbackId, Status: status });
    await MockDB.delay();
    const db = MockDB.load();
    const feedback = db.feedback.find(f => f.FeedbackID === feedbackId);
    if (!feedback) throw new Error("Feedback not found.");
    feedback.Status = status;
    MockDB.save(db);
    return { message: "Status updated" };
  },

  // Admin: Reply Feedback
  async replyFeedback(feedbackId, replyText) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/replies/add.php", { FeedbackID: feedbackId, ReplyText: replyText });
    await MockDB.delay();
    const db = MockDB.load();
    const reply = {
      ReplyID: MockDB.nextId("R", db.replies, "ReplyID"),
      FeedbackID: feedbackId,
      ReplyText: replyText,
      Date: MockDB.today()
    };
    db.replies.push(reply);
    MockDB.save(db);
    return reply;
  }
};