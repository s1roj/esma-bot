class DateFormatter {
  formatUzbek(date = new Date()) {
    const months = [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avgust",
      "sentabr",
      "oktabr",
      "noyabr",
      "dekabr",
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${day} ${month} ${year} yil`;
  }

  formatCertificateDate(date = new Date()) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}.${month}.${year} y.`;
  }

  formatDateRange(startDate, endDate) {
    const startDay = startDate.getDate();
    const startMonth = startDate.getMonth() + 1;
    const startYear = startDate.getFullYear();

    const endDay = endDate.getDate();
    const endMonth = endDate.getMonth() + 1;
    const endYear = endDate.getFullYear();

    return (
      `${startYear}-yil ${startDay}-${this.getMonthNameShort(startMonth)}dan ` +
      `${endYear}-yil ${endDay}-${this.getMonthNameShort(endMonth)}gacha`
    );
  }

  getMonthNameShort(monthNumber) {
    const months = [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avgust",
      "sentabr",
      "oktabr",
      "noyabr",
      "dekabr",
    ];
    return months[monthNumber - 1] || "aprel";
  }

  formatISODate(isoString) {
    const date = new Date(isoString);
    return this.formatCertificateDate(date);
  }

  getCurrentDateTime() {
    return new Date().toISOString();
  }

  getTimestamp() {
    return Date.now();
  }
}

module.exports = new DateFormatter();
