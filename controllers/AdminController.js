const AdminModel = require("../models/AdminModel.js");
const config = require("../config/config.js");

class AdminController {
  constructor(bot) {
    this.bot = bot;
  }

  async addAdmin(msg, match) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;

      if (userId !== config.superAdminId) {
        return this.bot.sendMessage(
          chatId,
          "❌ Faqat super admin yangi admin qo'shishi mumkin.",
        );
      }

      const newAdminId = parseInt(match[1]);

      if (isNaN(newAdminId)) {
        return this.bot.sendMessage(
          chatId,
          "❌ Noto'g'ri format. /addadmin 123456789 ko'rinishida yozing.",
        );
      }

      const added = AdminModel.addAdmin(newAdminId, userId);

      if (added) {
        this.bot.sendMessage(
          chatId,
          `✅ Admin muvaffaqiyatli qo'shildi!\nAdmin ID: ${newAdminId}`,
        );

        try {
          this.bot.sendMessage(
            newAdminId,
            "🎉 Siz admin sifatida tayinlandingiz!\n\nIshlatish mumkin bo'lgan buyruqlar:\n/newcert - Yangi sertifikat yaratish\n/stats - Statistika\n/help - Yordam",
          );
        } catch (error) {
          console.error("Send message error:", error);
        }
      } else {
        this.bot.sendMessage(chatId, "⚠️ Bu foydalanuvchi allaqachon admin.");
      }
    } catch (error) {
      console.error("Add admin error:", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async removeAdmin(msg, match) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;

      if (userId !== config.superAdminId) {
        return this.bot.sendMessage(
          chatId,
          "❌ Faqat super admin adminni o'chirishi mumkin.",
        );
      }

      const adminId = parseInt(match[1]);

      if (isNaN(adminId)) {
        return this.bot.sendMessage(
          chatId,
          "❌ Noto'g'ri format. /removeadmin 123456789 ko'rinishida yozing.",
        );
      }

      const removed = AdminModel.removeAdmin(adminId);

      if (removed) {
        this.bot.sendMessage(
          chatId,
          `✅ Admin o'chirildi!\nAdmin ID: ${adminId}`,
        );

        try {
          this.bot.sendMessage(
            adminId,
            "⚠️ Sizning admin huquqlaringiz bekor qilindi.",
          );
        } catch (e) {
          // Ignore
        }
      } else {
        this.bot.sendMessage(chatId, "⚠️ Bu foydalanuvchi admin emas.");
      }
    } catch (error) {
      console.error("Remove admin error:", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async listAdmins(msg) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;

      if (userId !== config.superAdminId) {
        return this.bot.sendMessage(
          chatId,
          "❌ Faqat super admin adminlar ro'yxatini ko'rishi mumkin.",
        );
      }

      const admins = AdminModel.getAdmins();

      let message = "👥 Adminlar ro'yxati:\n\n";
      message += `👑 Super Admin: ${config.superAdminId}\n\n`;

      if (admins.length === 0) {
        message += "Hozircha boshqa adminlar yo'q.";
      } else {
        message += "👨‍💼 Adminlar:\n";
        admins.forEach((adminId, index) => {
          message += `${index + 1}. ${adminId}\n`;
        });
      }

      this.bot.sendMessage(chatId, message);
    } catch (error) {
      console.error("List admins error:", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }
}

module.exports = AdminController;
