const config = require("../config/config.js");
const AdminModel = require("../models/AdminModel.js");

class AuthMiddleware {
  isSuperAdmin(userId) {
    return userId === config.superAdminId;
  }

  isAdmin(userId) {
    return this.isSuperAdmin(userId) || AdminModel.isAdmin(userId);
  }

  checkSuperAdmin(msg, bot) {
    if (!this.isSuperAdmin(msg.from.id)) {
      bot.sendMessage(
        msg.chat.id,
        "❌ Sizda bu buyruq uchun ruxsat yo'q. Faqat super admin bajarishi mumkin.",
      );
      return false;
    }
    return true;
  }

  checkAdmin(msg, bot) {
    if (!this.isAdmin(msg.from.id)) {
      bot.sendMessage(
        msg.chat.id,
        "❌ Sizda bu buyruq uchun ruxsat yo'q. Faqat adminlar bajarishi mumkin.",
      );
      return false;
    }
    return true;
  }
}

module.exports = new AuthMiddleware();
