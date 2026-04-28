const FileManager = require("../utils/Filemanager.js");
const CertificateModel = require("../models/CertificateModel.js");
const AuthMiddleware = require("../middlewares/Authmiddleware.js");
const Logger = require("../utils/Logger.js");

class SystemController {
  constructor(bot) {
    this.bot = bot;
  }

  async getSystemStats(msg) {
    try {
      const chatId = msg.chat.id;

      if (!AuthMiddleware.checkAdmin(msg, this.bot)) {
        return;
      }

      const storage = FileManager.getStorageStats();
      const certStats = CertificateModel.getCertificateStats();

      const message =
        `📊 TIZIM STATISTIKASI\n\n` +
        `📄 Sertifikatlar:\n` +
        `   Jami: ${certStats.total}\n` +
        `   Oxirgi ID: ${certStats.lastId}\n\n` +
        `💾 Xotira:\n` +
        `   Uploads: ${storage.uploads.size} MB (${storage.uploads.count} fayl)\n` +
        `   Data: ${storage.data.size} MB (${storage.data.count} fayl)\n` +
        `   Logs: ${storage.logs.size} MB (${storage.logs.count} fayl)\n\n` +
        `🕐 Server vaqti: ${new Date().toLocaleString("uz-UZ")}`;

      this.bot.sendMessage(chatId, message);
      Logger.info(`System stats requested by user ${msg.from.id}`);
    } catch (error) {
      Logger.error("Get system stats error", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async cleanOldFiles(msg) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;

      if (!AuthMiddleware.isSuperAdmin(userId)) {
        return this.bot.sendMessage(
          chatId,
          "❌ Faqat super admin bu buyruqni bajarishi mumkin.",
        );
      }

      const opts = {
        reply_markup: {
          inline_keyboard: [
            [
              { text: "30 kunlik", callback_data: "clean_30" },
              { text: "60 kunlik", callback_data: "clean_60" },
              { text: "90 kunlik", callback_data: "clean_90" },
            ],
            [{ text: "❌ Bekor qilish", callback_data: "clean_cancel" }],
          ],
        },
      };

      this.bot.sendMessage(
        chatId,
        "🗑️ Qaysi yoshdagi fayllarni o'chirmoqchisiz?",
        opts,
      );
    } catch (error) {
      Logger.error("Clean old files error", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async handleCleanCallback(query) {
    try {
      const chatId = query.message.chat.id;
      const data = query.data;

      if (data === "clean_cancel") {
        this.bot.sendMessage(chatId, "❌ Tozalash bekor qilindi.");
        this.bot.answerCallbackQuery(query.id);
        return;
      }

      const daysMap = {
        clean_30: 30,
        clean_60: 60,
        clean_90: 90,
      };

      const days = daysMap[data];
      if (days) {
        const uploadsDir = "./uploads";
        const deletedCount = FileManager.deleteOldFiles(uploadsDir, days);

        Logger.adminAction(query.from.id, "clean_old_files", {
          days,
          deletedCount,
        });

        this.bot.sendMessage(
          chatId,
          `✅ Tozalash bajarildi!\n\n` +
            `O'chirilgan fayllar: ${deletedCount}\n` +
            `Yosh: ${days} kundan eski`,
        );
      }

      this.bot.answerCallbackQuery(query.id);
    } catch (error) {
      Logger.error("Handle clean callback error", error);
    }
  }

  async searchCertificate(msg, match) {
    try {
      const chatId = msg.chat.id;

      if (!AuthMiddleware.checkAdmin(msg, this.bot)) {
        return;
      }

      const searchTerm = match[1];
      const cert = CertificateModel.getCertificateByNumber(searchTerm);

      if (cert) {
        const message =
          `📄 Sertifikat topildi:\n\n` +
          `🆔 ID: ${cert.id}\n` +
          `📄 Raqam: ${cert.certificateNumber}\n` +
          `👤 Ism: ${cert.fullName}\n` +
          `📅 Sana: ${cert.date}\n` +
          `👨‍💼 Yaratgan: ${cert.createdBy}\n` +
          `🕐 Yaratilgan: ${new Date(cert.createdAt).toLocaleString("uz-UZ")}`;

        this.bot.sendMessage(chatId, message);

        if (FileManager.fileExists(cert.filePath)) {
          this.bot.sendDocument(chatId, cert.filePath);
        }
      } else {
        this.bot.sendMessage(chatId, "❌ Sertifikat topilmadi.");
      }
    } catch (error) {
      Logger.error("Search certificate error", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async getRecentCertificates(msg) {
    try {
      const chatId = msg.chat.id;

      if (!AuthMiddleware.checkAdmin(msg, this.bot)) {
        return;
      }

      const allCerts = CertificateModel.getAllCertificates();
      const recent = allCerts.slice(-10).reverse();

      if (recent.length === 0) {
        return this.bot.sendMessage(chatId, "Hali sertifikat yaratilmagan.");
      }

      let message = "📄 Oxirgi 10 ta sertifikat:\n\n";

      recent.forEach((cert, index) => {
        message += `${index + 1}. ${cert.certificateNumber} - ${cert.fullName}\n`;
        message += `   📅 ${new Date(cert.createdAt).toLocaleDateString("uz-UZ")}\n\n`;
      });

      this.bot.sendMessage(chatId, message);
    } catch (error) {
      Logger.error("Get recent certificates error", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }
}

module.exports = SystemController;
