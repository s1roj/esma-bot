class Validator {
  isValidTelegramId(id) {
    return Number.isInteger(id) && id > 0;
  }

  isValidName(name) {
    if (!name || typeof name !== "string") {
      return false;
    }

    const trimmed = name.trim();
    return trimmed.length >= 2 && trimmed.length <= 200;
  }

  isValidDescription(description) {
    if (!description || typeof description !== "string") {
      return false;
    }

    const trimmed = description.trim();
    return trimmed.length >= 10 && trimmed.length <= 1000;
  }

  isValidDate(date) {
    if (!date || typeof date !== "string") {
      return false;
    }

    const trimmed = date.trim();
    return trimmed.length >= 5 && trimmed.length <= 50;
  }

  isValidCertificateNumber(certNumber) {
    if (!certNumber || typeof certNumber !== "string") {
      return false;
    }

    const pattern = /^BI\s№\s\d{3,}$/;
    return pattern.test(certNumber);
  }

  sanitizeText(text) {
    if (!text) return "";

    return text
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .trim();
  }

  isValidFilePath(filePath) {
    if (!filePath || typeof filePath !== "string") {
      return false;
    }

    const normalized = filePath.replace(/\\/g, "/");
    return !normalized.includes("../") && !normalized.includes("..\\");
  }
}

module.exports = new Validator();
