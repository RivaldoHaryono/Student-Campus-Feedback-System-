// categoryApi.js - Manage of Category (Select, Add, Edit, Delete).

const CategoryApi = {
  // Select Category: list all categories
  async getCategories() {
    if (!API_CONFIG.USE_MOCK) return apiRequest("GET", "/categories/list.php");
    await MockDB.delay(150);
    return MockDB.load().categories;
  },

  async addCategory(name) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/categories/add.php", { Name: name });
    await MockDB.delay();
    const db = MockDB.load();
    const category = { CategoryID: MockDB.nextId("C", db.categories, "CategoryID"), Name: name };
    db.categories.push(category);
    MockDB.save(db);
    return category;
  },

  async editCategory(categoryId, name) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/categories/edit.php", { CategoryID: categoryId, Name: name });
    await MockDB.delay();
    const db = MockDB.load();
    const category = db.categories.find(c => c.CategoryID === categoryId);
    if (!category) throw new Error("Category not found.");
    category.Name = name;
    MockDB.save(db);
    return category;
  },

  async deleteCategory(categoryId) {
    if (!API_CONFIG.USE_MOCK) return apiRequest("POST", "/categories/delete.php", { CategoryID: categoryId });
    await MockDB.delay();
    const db = MockDB.load();
    // Mock rule: keep data consistent, so a category in use cannot be deleted
    if (db.feedback.some(f => f.CategoryID === categoryId)) {
      throw new Error("This category is used by existing feedback.");
    }
    db.categories = db.categories.filter(c => c.CategoryID !== categoryId);
    MockDB.save(db);
    return { message: "Deleted" };
  }
};