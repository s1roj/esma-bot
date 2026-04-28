const CertificateModel = require("../models/CertificateModel");
const PdfService = require("../services/Pdfservice");
const AuthMiddleware = require("../middlewares/Authmiddleware");
const Logger = require("../utils/Logger");
const Validator = require("../utils/Validator");

class CertificateController {
  constructor(bot) {
    this.bot = bot;
    this.pendingCertificates = new Map();
  }

  async startNewCertificate(msg) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;

      // Admin tekshiruvi
      if (!AuthMiddleware.checkAdmin(msg, this.bot)) {
        return;
      }

      // Yangi sertifikat ma'lumotlari
      const nextId = CertificateModel.getNextId();
      this.pendingCertificates.set(userId, {
        id: nextId,
        // TO'G'RI № BELGISI - Unicode U+2116
        certificateNumber: `BI \u2116 ${String(nextId).padStart(3, "0")}`,
        step: "name",
      });

      this.bot.sendMessage(
        chatId,
        `📝 Yangi sertifikat yaratish boshlandi!\n\n` +
          `Sertifikat raqami: BI \u2116 ${String(nextId).padStart(3, "0")}\n\n` +
          `Iltimos, ism va familyani kiriting:`,
      );
    } catch (error) {
      console.error("Start certificate error:", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }

  async handleMessage(msg) {
    try {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      const text = msg.text;

      // Agar foydalanuvchi sertifikat yaratayotgan bo'lsa
      if (!this.pendingCertificates.has(userId)) {
        return;
      }

      const certData = this.pendingCertificates.get(userId);

      switch (certData.step) {
        case "name":
          if (!Validator.isValidName(text)) {
            return this.bot.sendMessage(
              chatId,
              "❌ Ism juda qisqa yoki uzun. Iltimos, to'g'ri ism kiriting.",
            );
          }

          certData.fullName = Validator.sanitizeText(text);
          certData.step = "description";
          Logger.info(
            `Certificate ${certData.id}: Name set to ${certData.fullName}`,
          );

          this.bot.sendMessage(
            chatId,
            `✅ Ism saqlandi: ${certData.fullName}\n\n` +
              `Endi sertifikat uchun tavsifni kiriting:\n` +
              `(Masalan: "2026-yil 6-apreldan 2026-yil 15-aprelgacha...")`,
          );
          break;

        case "description":
          if (!Validator.isValidDescription(text)) {
            return this.bot.sendMessage(
              chatId,
              "❌ Tavsif juda qisqa yoki uzun. Iltimos, kamida 10 ta belgi kiriting.",
            );
          }

          certData.description = Validator.sanitizeText(text);
          certData.step = "date";

          this.bot.sendMessage(
            chatId,
            `✅ Tavsif saqlandi!\n\n` +
              `Sanani kiriting:\n` +
              `(Masalan: "15.04.2026 y.")`,
          );
          break;

        case "date":
          if (!Validator.isValidDate(text)) {
            return this.bot.sendMessage(
              chatId,
              "❌ Sana formati noto'g'ri. Iltimos, to'g'ri sana kiriting.",
            );
          }

          certData.date = Validator.sanitizeText(text);
          certData.step = "confirm";

          const confirmMessage =
            `📋 Sertifikat ma'lumotlari:\n\n` +
            `📄 Raqam: ${certData.certificateNumber}\n` +
            `👤 Ism: ${certData.fullName}\n` +
            `📝 Tavsif: ${certData.description}\n` +
            `📅 Sana: ${certData.date}\n\n` +
            `Tasdiqlaysizmi?`;

          const opts = {
            reply_markup: {
              inline_keyboard: [
                [
                  { text: "✅ Ha, yaratish", callback_data: "confirm_cert" },
                  { text: "❌ Bekor qilish", callback_data: "cancel_cert" },
                ],
              ],
            },
          };

          this.bot.sendMessage(chatId, confirmMessage, opts);
          break;
      }

      this.pendingCertificates.set(userId, certData);
    } catch (error) {
      console.error("Handle message error:", error);
    }
  }

  async handleCallback(query) {
    try {
      const chatId = query.message.chat.id;
      const userId = query.from.id;
      const data = query.data;

      if (data === "confirm_cert") {
        await this.generateCertificate(userId, chatId);
      } else if (data === "cancel_cert") {
        this.pendingCertificates.delete(userId);
        this.bot.sendMessage(chatId, "❌ Sertifikat yaratish bekor qilindi.");
      }

      this.bot.answerCallbackQuery(query.id);
    } catch (error) {
      console.error("Handle callback error:", error);
    }
  }

  async generateCertificate(userId, chatId) {
    try {
      const certData = this.pendingCertificates.get(userId);

      if (!certData) {
        return this.bot.sendMessage(chatId, "❌ Ma'lumot topilmadi.");
      }

      Logger.info(
        `Starting certificate generation for user ${userId}`,
        certData,
      );
      this.bot.sendMessage(chatId, "⏳ Sertifikat yaratilmoqda...");

      // PDF yaratish
      const pdfResult = await PdfService.generateCertificate({
        id: certData.id,
        certificateNumber: certData.certificateNumber,
        fullName: certData.fullName,
        description: certData.description,
        date: certData.date,
      });

      // Ma'lumotlar bazasiga saqlash
      const savedCert = CertificateModel.saveCertificate({
        certificateNumber: certData.certificateNumber,
        fullName: certData.fullName,
        description: certData.description,
        date: certData.date,
        createdBy: userId,
        filePath: pdfResult.filePath,
        qrCode: pdfResult.qrCode,
      });

      Logger.certificateCreated(savedCert.id, userId, savedCert.fullName);

      // PDFni yuborish
      await this.bot.sendDocument(chatId, pdfResult.filePath, {
        caption:
          `✅ Sertifikat muvaffaqiyatli yaratildi!\n\n` +
          `📄 Raqam: ${savedCert.certificateNumber}\n` +
          `👤 Ism: ${savedCert.fullName}\n` +
          `🆔 ID: ${savedCert.id}`,
      });

      // Pending ma'lumotni o'chirish
      this.pendingCertificates.delete(userId);
    } catch (error) {
      Logger.error("Generate certificate error", {
        userId,
        error: error.message,
      });
      this.bot.sendMessage(
        chatId,
        "❌ Sertifikat yaratishda xatolik yuz berdi.",
      );
      this.pendingCertificates.delete(userId);
    }
  }

  async getStats(msg) {
    try {
      const chatId = msg.chat.id;

      if (!AuthMiddleware.checkAdmin(msg, this.bot)) {
        return;
      }

      const stats = CertificateModel.getCertificateStats();
      const message =
        `📊 Statistika:\n\n` +
        `📄 Jami sertifikatlar: ${stats.total}\n` +
        `🔢 Oxirgi ID: ${stats.lastId}`;

      this.bot.sendMessage(chatId, message);
    } catch (error) {
      console.error("Get stats error:", error);
      this.bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi.");
    }
  }
}

module.exports = CertificateController;
