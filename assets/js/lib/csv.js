(function () {
  "use strict";

  function parseCsv(text) {
    if (!text || !text.trim()) return [];
    const lines = text.trim().split(/\r?\n/);
    const headers = lines.shift().split(",");
    return lines.map((line) => {
      const values = line.split(",");
      return headers.reduce((record, header, index) => {
        record[header] = values[index] || "";
        return record;
      }, {});
    });
  }

  window.parseCsv = parseCsv;
})();
