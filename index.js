const TelegramBot = require("node-telegram-bot-api");
const config = require("./config/config.js");
const AdminController = require("./controllers/AdminController.js");
const CertificateController = require("./controllers/CertificateController.js");
const SystemController = require("./controllers/SystemController.js");
const Logger = require("./utils/Logger.js");
const fs = require("fs");
const express = require("express");
const path = require("path");

const ensureDirectories = () => {
  const dirs = ["./uploads", "./logs", "./data", "./public/logos"];
  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

ensureDirectories();
const app = express();
const PORT = 3000;
app.set('trust proxy', 1);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.send("Server ishlayapti 🚀");
});

app.listen(PORT, () => {
  console.log(`🌐 Server running on port ${PORT}`);
});

const bot = new TelegramBot(config.botToken, { polling: true });

const adminController = new AdminController(bot);
const certificateController = new CertificateController(bot);
const systemController = new SystemController(bot);

Logger.info("Bot started successfully");
console.log("🤖 Bot ishga tushdi...");

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  let message =
    "👋 Assalomu alaykum! Sertifikat yaratish botiga xush kelibsiz.\n\n";

  if (userId === config.superAdminId) {
    message +=
      "👑 Siz super adminsiz!\n\n" +
      "📋 Super Admin buyruqlari:\n" +
      "/addadmin [ID] - Yangi admin qo'shish\n" +
      "/removeadmin [ID] - Adminni o'chirish\n" +
      "/adminlist - Adminlar ro'yxati\n\n";
  }

  message +=
    "📋 Admin buyruqlari:\n" +
    "/newcert - Yangi sertifikat yaratish\n" +
    "/stats - Statistika\n" +
    "/system - Tizim ma'lumotlari\n" +
    "/search [raqam] - Sertifikat qidirish\n" +
    "/recent - Oxirgi sertifikatlar\n" +
    "/help - Yordam";

  bot.sendMessage(chatId, message);
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  let message = "📚 Yordam:\n\n";

  if (userId === config.superAdminId) {
    message +=
      "👑 Super Admin:\n" +
      "/addadmin 123456789 - Yangi admin qo'shish\n" +
      "/removeadmin 123456789 - Adminni o'chirish\n" +
      "/adminlist - Barcha adminlar\n" +
      "/clean - Eski fayllarni tozalash\n\n";
  }

  message +=
    "👨‍💼 Admin:\n" +
    "/newcert - Yangi sertifikat yaratish\n" +
    "/stats - Sertifikat statistikasi\n" +
    "/system - Tizim statistikasi\n" +
    "/search [raqam] - Sertifikat qidirish\n" +
    "/recent - Oxirgi sertifikatlar\n\n" +
    "❓ Savol-javob:\n" +
    "Sertifikat yaratish uchun /newcert buyrug'ini bosing va ko'rsatmalarga amal qiling.";

  bot.sendMessage(chatId, message);
});

bot.onText(/\/addadmin (.+)/, (msg, match) => {
  adminController.addAdmin(msg, match);
});

bot.onText(/\/removeadmin (.+)/, (msg, match) => {
  adminController.removeAdmin(msg, match);
});

bot.onText(/\/adminlist/, (msg) => {
  adminController.listAdmins(msg);
});

bot.onText(/\/newcert/, (msg) => {
  certificateController.startNewCertificate(msg);
});

bot.onText(/\/stats/, (msg) => {
  certificateController.getStats(msg);
});

bot.onText(/\/system/, (msg) => {
  systemController.getSystemStats(msg);
});

bot.onText(/\/clean/, (msg) => {
  systemController.cleanOldFiles(msg);
});

bot.onText(/\/search (.+)/, (msg, match) => {
  systemController.searchCertificate(msg, match);
});

bot.onText(/\/recent/, (msg) => {
  systemController.getRecentCertificates(msg);
});

bot.on("message", (msg) => {
  if (!msg.text || msg.text.startsWith("/")) {
    return;
  }

  certificateController.handleMessage(msg);
});

bot.on("callback_query", (query) => {
  if (query.data.startsWith("clean_")) {
    systemController.handleCleanCallback(query);
  } else {
    certificateController.handleCallback(query);
  }
});

bot.on("polling_error", (error) => {
  Logger.error("Polling error", error);
  console.error("Polling error:", error);
});

process.on("unhandledRejection", (error) => {
  Logger.error("Unhandled rejection", error);
  console.error("Unhandled rejection:", error);
});

module.exports = bot;
