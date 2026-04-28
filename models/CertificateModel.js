const fs = require("fs");
const path = require("path");

class CertificateModel {
  constructor() {
    this.dataPath = path.join(__dirname, "../data/certificates.json");
    this.ensureDataFile();
  }

  ensureDataFile() {
    const dataDir = path.dirname(this.dataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.dataPath)) {
      this.saveData({ certificates: [], lastId: 0 });
    }
  }

  loadData() {
    try {
      const data = fs.readFileSync(this.dataPath, "utf8");
      return JSON.parse(data);
    } catch (error) {
      return { certificates: [], lastId: 0 };
    }
  }

  saveData(data) {
    fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
  }

  getNextId() {
    const data = this.loadData();
    return (data.lastId || 0) + 1;
  }

  saveCertificate(certificateData) {
    const data = this.loadData();
    const newId = this.getNextId();

    const certificate = {
      id: newId,
      certificateNumber:
        certificateData.certificateNumber ||
        `BI \u2116 ${String(newId).padStart(3, "0")}`,
      fullName: certificateData.fullName,
      description: certificateData.description,
      date: certificateData.date,
      createdAt: new Date().toISOString(),
      createdBy: certificateData.createdBy,
      filePath: certificateData.filePath,
      qrCode: certificateData.qrCode,
    };

    data.certificates.push(certificate);
    data.lastId = newId;
    this.saveData(data);

    return certificate;
  }

  getCertificateById(id) {
    const data = this.loadData();
    return data.certificates.find((cert) => cert.id === id);
  }

  getCertificateByNumber(certNumber) {
    const data = this.loadData();
    return data.certificates.find(
      (cert) => cert.certificateNumber === certNumber,
    );
  }

  getAllCertificates() {
    const data = this.loadData();
    return data.certificates || [];
  }

  getCertificateStats() {
    const data = this.loadData();
    return {
      total: data.certificates.length,
      lastId: data.lastId,
    };
  }
}

module.exports = new CertificateModel();
