const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

class PdfService {
  decodeHtmlEntities(text) {
    return text
      .replace(/&#x27;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ")
      .replace(/\u2018/g, "'")
      .replace(/\u2019/g, "'")
      .replace(/\u02BC/g, "'");
  }

  async generateCertificate(data) {
    return new Promise(async (resolve, reject) => {
      try {
        const { certificateNumber, fullName, description, date, id } = data;

        const cleanDescription = this.decodeHtmlEntities(description);
        const cleanCertNumber = certificateNumber.trim();
        const cleanFullName = this.decodeHtmlEntities(fullName);

        const doc = new PDFDocument({ size: "A4", margin: 50 });

        const fontRegular = path.join(__dirname, "../assets/fonts/times.ttf");
        const fontBold = path.join(__dirname, "../assets/fonts/timesd.ttf");

        doc.registerFont("Times", fontRegular);
        doc.registerFont("Times-Bold", fontBold);

        const fileName = `certificate_${id}_${Date.now()}.pdf`;
        const filePath = path.join(__dirname, "../uploads", fileName);
        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        const pageWidth = doc.page.width;
        const contentX = 45;
        const contentW = pageWidth - 90;

        this.drawBorder(doc);

        const afterHeaderY = await this.addHeader(
          doc,
          pageWidth,
          contentX,
          contentW,
        );

        doc
          .fontSize(42)
          .fillColor("#0033CC")
          .font("Helvetica-Bold")
          .text("SERTIFIKAT", contentX, afterHeaderY + 5, {
            align: "center",
            width: contentW,
          });

        doc
          .fontSize(13)
          .fillColor("#000")
          .font("Times")
          .text(cleanCertNumber, contentX, afterHeaderY + 58, {
            align: "center",
            width: contentW,
          });

        doc
          .moveTo(80, afterHeaderY + 78)
          .lineTo(520, afterHeaderY + 78)
          .strokeColor("#0033CC")
          .lineWidth(1.5)
          .stroke();

        doc
          .fontSize(14)
          .fillColor("#0033CC")
          .font("Helvetica-Bold")
          .text(cleanFullName, contentX, afterHeaderY + 90, {
            align: "center",
            width: contentW,
          });

        doc
          .fontSize(13)
          .fillColor("#000")
          .font("Helvetica")
          .text(cleanDescription, 70, afterHeaderY + 118, {
            align: "justify",
            width: 460,
            lineGap: 6,
          });

        const bottomY = 648;
        const qrSize = 90;
        const qrX = pageWidth - contentX - qrSize;
        const rektorW = qrX - contentX;

        const rektorY = bottomY + (qrSize - 40) / 2;

        doc
          .fontSize(13)
          .font("Helvetica-BoldOblique")
          .text("Rektor: R. N. To'rayev", contentX, rektorY, {
            width: rektorW,
          });

        doc
          .fontSize(13)
          .font("Helvetica-Oblique")
          .text(date, contentX, rektorY + 22, {
            width: rektorW,
          });

        const fileUrl = `${process.env.BASE_URL || "http://localhost:3000"}/uploads/${fileName}`;
        const qrCodeDataUrl = await QRCode.toDataURL(fileUrl);
        const qrBuffer = Buffer.from(qrCodeDataUrl.split(",")[1], "base64");
        doc.image(qrBuffer, qrX, bottomY, {
          width: qrSize,
          height: qrSize,
        });

        doc.end();

        writeStream.on("finish", () =>
          resolve({ filePath, fileName, qrCode: fileUrl }),
        );
        writeStream.on("error", reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  drawBorder(doc) {
    const m = 25;
    const im = 32;

    doc
      .rect(m, m, doc.page.width - 2 * m, doc.page.height - 2 * m)
      .strokeColor("#6600AA")
      .lineWidth(3)
      .stroke();

    doc
      .rect(im, im, doc.page.width - 2 * im, doc.page.height - 2 * im)
      .strokeColor("#0033CC")
      .lineWidth(2)
      .stroke();
  }

  async addHeader(doc, pageWidth, contentX, contentW) {
    const esma = path.join(__dirname, "../assets/images/esma.png");
    const elektr = path.join(__dirname, "../assets/images/elektr.png");
    const otm = path.join(__dirname, "../assets/images/otm.png");
    const tdmau = path.join(__dirname, "../assets/images/tdmau.png");

    let currentY = 45;

    // 🔹 1. ESMA + TEXT (yuqori blok)
    const esmaWidth = 150;
    const esmaHeight = 90;

    const halfW = (pageWidth - 2 * contentX) / 2;
    const esmaX = contentX + (halfW - esmaWidth) / 2;
    const textX = contentX + halfW;
    const textW = halfW;

    doc.image(esma, esmaX, currentY, {
      width: esmaWidth,
      height: esmaHeight,
    });

    const inspText =
      "Vazirlar Mahkamasi huzuridagi elektr energiyasi, neft mahsulotlari va gazdan foydalanishni nazorat qilish inspeksiyasi";

    const textHeight = doc.heightOfString(inspText, {
      width: textW,
      align: "center",
    });

    const textY = currentY + (esmaHeight - textHeight) / 2;

    doc
      .fontSize(11)
      .fillColor("#0033CC")
      .font("Helvetica-Bold")
      .text(inspText, textX, textY, {
        width: textW,
        align: "center",
      });

    currentY += esmaHeight + 20;

    // 🔹 2. LOGOLAR (endi dinamik)
    let sideSize = 95;
    let centerHeight = Math.round(sideSize * 1.5);
    let centerWidth = Math.round(centerHeight * 1.66);
    const logoGap = 18;

    const maxWidth = pageWidth - contentX * 2;
    let totalW = sideSize + logoGap + centerWidth + logoGap + sideSize;

    if (totalW > maxWidth) {
      const scale = maxWidth / totalW;
      sideSize *= scale;
      centerWidth *= scale;
      centerHeight *= scale;
    }

    const logoY = currentY;
    const sideY = logoY + (centerHeight - sideSize) / 2;

    totalW = sideSize + logoGap + centerWidth + logoGap + sideSize;
    const startX = (pageWidth - totalW) / 2;

    doc.image(elektr, startX, sideY, {
      width: sideSize,
      height: sideSize,
    });

    doc.image(otm, startX + sideSize + logoGap, logoY, {
      width: centerWidth,
      height: centerHeight,
    });

    const tdmauWidth = sideSize * 1.08;
    const tdmauHeight = sideSize;

    doc.image(
      tdmau,
      startX + sideSize + logoGap + centerWidth + logoGap,
      sideY,
      {
        width: tdmauWidth,
        height: tdmauHeight,
      },
    );

    currentY += centerHeight + 18;

    // 🔹 3. TEXTLAR
    doc
      .fontSize(13)
      .fillColor("#0033CC")
      .font("Helvetica-Bold")
      .text("O'zbekiston Respublikasi", contentX, currentY, {
        align: "center",
        width: contentW,
      });

    doc
      .fontSize(12)
      .text(
        "Oliy ta'lim, fan va innovatsiyalar vazirligi",
        contentX,
        currentY + 18,
        {
          align: "center",
          width: contentW,
        },
      );

    doc
      .fontSize(12)
      .text(
        "Termiz davlat muhandislik va agrotexnologiyalar universiteti",
        contentX,
        currentY + 36,
        { align: "center", width: contentW },
      );

    return currentY + 56;
  }
}

module.exports = new PdfService();
