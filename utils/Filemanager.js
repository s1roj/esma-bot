const fs = require('fs');
const path = require('path');

class FileManager {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../uploads');
    this.dataDir = path.join(__dirname, '../data');
    this.logsDir = path.join(__dirname, '../logs');
  }

  deleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Delete file error:', error);
      return false;
    }
  }

  getFileSize(filePath) {
    try {
      const stats = fs.statSync(filePath);
      return (stats.size / (1024 * 1024)).toFixed(2);
    } catch (error) {
      return 0;
    }
  }

  getFilesInDirectory(directory) {
    try {
      return fs.readdirSync(directory);
    } catch (error) {
      return [];
    }
  }

  deleteOldFiles(directory, daysOld = 30) {
    try {
      const files = this.getFilesInDirectory(directory);
      const now = Date.now();
      const maxAge = daysOld * 24 * 60 * 60 * 1000; 
      
      let deletedCount = 0;
      
      files.forEach(file => {
        const filePath = path.join(directory, file);
        const stats = fs.statSync(filePath);
        
        if (now - stats.mtimeMs > maxAge) {
          this.deleteFile(filePath);
          deletedCount++;
        }
      });
      
      return deletedCount;
    } catch (error) {
      console.error('Delete old files error:', error);
      return 0;
    }
  }

  getDirectorySize(directory) {
    try {
      const files = this.getFilesInDirectory(directory);
      let totalSize = 0;
      
      files.forEach(file => {
        const filePath = path.join(directory, file);
        const stats = fs.statSync(filePath);
        if (stats.isFile()) {
          totalSize += stats.size;
        }
      });
      
      return (totalSize / (1024 * 1024)).toFixed(2); 
    } catch (error) {
      return 0;
    }
  }

  getFileCount(directory) {
    try {
      const files = this.getFilesInDirectory(directory);
      return files.filter(file => {
        const filePath = path.join(directory, file);
        return fs.statSync(filePath).isFile();
      }).length;
    } catch (error) {
      return 0;
    }
  }

  fileExists(filePath) {
    return fs.existsSync(filePath);
  }

  ensureDirectory(directory) {
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true });
    }
  }

  moveFile(sourcePath, destPath) {
    try {
      fs.renameSync(sourcePath, destPath);
      return true;
    } catch (error) {
      console.error('Move file error:', error);
      return false;
    }
  }

  copyFile(sourcePath, destPath) {
    try {
      fs.copyFileSync(sourcePath, destPath);
      return true;
    } catch (error) {
      console.error('Copy file error:', error);
      return false;
    }
  }

  getStorageStats() {
    return {
      uploads: {
        size: this.getDirectorySize(this.uploadsDir),
        count: this.getFileCount(this.uploadsDir)
      },
      data: {
        size: this.getDirectorySize(this.dataDir),
        count: this.getFileCount(this.dataDir)
      },
      logs: {
        size: this.getDirectorySize(this.logsDir),
        count: this.getFileCount(this.logsDir)
      }
    };
  }
}

module.exports = new FileManager();