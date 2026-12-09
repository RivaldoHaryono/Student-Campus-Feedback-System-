// studentApi.js - Manage of Student (Register, Edit, Delete).

const StudentApi = {
  // Student registers: { StudentID, Name, Email, Username, Password }
  async register(data) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/students/register.php", data);

    await MockDB.delay();
    const db = MockDB.load();
    if (db.students.some(s => s.StudentID === data.StudentID)) {
      throw new Error("This Student ID is already registered.");
    }
    if (db.students.some(s => s.Username === data.Username)) {
      throw new Error("This username is already taken.");
    }
    db.students.push({ ...data });
    MockDB.save(db);
    return { message: "Registered" };
  },

  // Admin: list all students
  async getStudents() {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/students/list.php");
    await MockDB.delay();
    return MockDB.load().students.map(s => ({
      StudentID: s.StudentID, Name: s.Name, Email: s.Email, Username: s.Username
    }));
  },

  // Admin: edit a student { Name, Email }
  async editStudent(studentId, data) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/students/edit.php", { StudentID: studentId, ...data });
    await MockDB.delay();
    const db = MockDB.load();
    const student = db.students.find(s => s.StudentID === studentId);
    if (!student) throw new Error("Student not found.");
    student.Name = data.Name;
    student.Email = data.Email;
    MockDB.save(db);
    return { message: "Updated" };
  },

  // Admin: delete a student (their feedback and replies are removed too)
  async deleteStudent(studentId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/students/delete.php", { StudentID: studentId });
    await MockDB.delay();
    const db = MockDB.load();
    const removedIds = db.feedback.filter(f => f.StudentID === studentId).map(f => f.FeedbackID);
    db.students = db.students.filter(s => s.StudentID !== studentId);
    db.feedback = db.feedback.filter(f => f.StudentID !== studentId);
    db.replies = db.replies.filter(r => !removedIds.includes(r.FeedbackID));
    MockDB.save(db);
    return { message: "Deleted" };
  }
};