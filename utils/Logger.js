const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getCurrentDate() {
    return new Date().toISOString().split('T')[0];
  }

  getCurrentTime() {
    return new Date().toISOString();
  }

  formatMessage(level, message, data = null) {
    const timestamp = this.getCurrentTime();
    let logMessage = `[${timestamp}] [${level}] ${message}`;
    
    if (data) {
      logMessage += `\n${JSON.stringify(data, null, 2)}`;
    }
    
    return logMessage;
  }

  writeToFile(message) {
    const date = this.getCurrentDate();
    const logFile = path.join(this.logDir, `bot_${date}.log`);
    
    fs.appendFileSync(logFile, message + '\n');
  }

  info(message, data = null) {
    const logMessage = this.formatMessage('INFO', message, data);
    console.log(logMessage);
    this.writeToFile(logMessage);
  }

  error(message, data = null) {
    const logMessage = this.formatMessage('ERROR', message, data);
    console.error(logMessage);
    this.writeToFile(logMessage);
  }

  warn(message, data = null) {
    const logMessage = this.formatMessage('WARN', message, data);
    console.warn(logMessage);
    this.writeToFile(logMessage);
  }

  debug(message, data = null) {
    const logMessage = this.formatMessage('DEBUG', message, data);
    console.log(logMessage);
    this.writeToFile(logMessage);
  }

  adminAction(adminId, action, details = null) {
    const message = `Admin ${adminId} performed action: ${action}`;
    this.info(message, details);
  }

  certificateCreated(certId, adminId, fullName) {
    const message = `Certificate ${certId} created by admin ${adminId} for ${fullName}`;
    this.info(message);
  }
}

module.exports = new Logger();