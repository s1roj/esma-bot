const fs = require("fs");
const path = require("path");

class AdminModel {
  constructor() {
    this.dataPath = path.join(__dirname, "../../data/admins.json");
    this.ensureDataFile();
  }

  ensureDataFile() {
    const dataDir = path.dirname(this.dataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.dataPath)) {
      this.saveData({ admins: [] });
    }
  }

  loadData() {
    try {
      const data = fs.readFileSync(this.dataPath, "utf8");
      return JSON.parse(data);
    } catch (error) {
      return { admins: [] };
    }
  }

  saveData(data) {
    fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
  }

  getAdmins() {
    const data = this.loadData();
    return data.admins || [];
  }

  addAdmin(userId, addedBy) {
    const data = this.loadData();
    if (!data.admins.includes(userId)) {
      data.admins.push(userId);
      this.saveData(data);
      return true;
    }
    return false;
  }

  removeAdmin(userId) {
    const data = this.loadData();
    const index = data.admins.indexOf(userId);
    if (index > -1) {
      data.admins.splice(index, 1);
      this.saveData(data);
      return true;
    }
    return false;
  }

  isAdmin(userId) {
    const admins = this.getAdmins();
    return admins.includes(userId);
  }
}

module.exports = new AdminModel();
