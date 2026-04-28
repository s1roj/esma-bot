require("dotenv").config();

module.exports = {
  botToken: process.env.BOT_TOKEN,
  superAdminId: parseInt(process.env.SUPER_ADMIN_ID),
  nodeEnv: process.env.NODE_ENV || "development",

  paths: {
    uploads: "./uploads",
    logs: "./logs",
    logos: "./public/logos",
  },

  certificate: {
    defaultTemplate: {
      title:
        "O'zbekiston Respublikasi\nOliy ta'lim, fan va innovatsiyalar vazirligi\nTermiz davlat muhindislik va agrotexnologiyalar\nuniversiteti",
      header: "SERTIFIKAT",
      footer: "Rektor: R. N. To'rayev",
    },
  },
};
