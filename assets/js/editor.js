(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("project");

  if (!projectId) {
    window.location.href = "../index.html";
    return;
  }

  const projectMeta = window.ProjectStore.getProject(projectId);
  if (!projectMeta) {
    window.alert("Project not found. Please create or open a project from Home.");
    window.location.href = "../index.html";
    return;
  }

  const saveStatus = document.getElementById("saveStatus");
  document.getElementById("projectName").textContent = projectMeta.name;

  const students = window.ProjectStore.loadProjectRows(projectId);

  function setSaveStatus(text, isError = false) {
    saveStatus.textContent = text;
    saveStatus.style.color = isError ? "#b91c1c" : "";
  }

  function timestamp() {
    return new Date().toLocaleTimeString();
  }

  function groupSort(a, b) {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
    return String(a).localeCompare(String(b), undefined, { numeric: true });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function studentRowHtml(student) {
    return `
      <tr data-group="${escapeHtml(student.Group)}">
        <td class="col-no" data-field="No" contenteditable="true">${escapeHtml(student.No)}</td>
        <td class="col-name" data-field="Full Name" contenteditable="true">${escapeHtml(student["Full Name"] || "")}</td>
        <td class="col-matric" data-field="Matric No" contenteditable="true">${escapeHtml(student["Matric No"] || "")}</td>
        <td class="col-dept" data-field="Department" contenteditable="true">${escapeHtml(student.Department || "Computer Science")}</td>
        <td class="col-level" data-field="Level" contenteditable="true">${escapeHtml(student.Level || "200")}</td>
        <td class="col-score" data-field="Score" contenteditable="true">${escapeHtml(student.Score || "")}</td>
        <td class="col-action"><button type="button" class="remove-row" title="Remove row">-</button></td>
      </tr>
    `;
  }

  function renderGroups(rows) {
    const grouped = rows.reduce((collection, row) => {
      const group = String(row.Group || "").trim() || "1";
      if (!collection[group]) collection[group] = [];
      collection[group].push(row);
      return collection;
    }, {});

    const groupNumbers = Object.keys(grouped).sort(groupSort);
    document.getElementById("totalGroups").textContent = `${groupNumbers.length} Groups`;

    document.getElementById("groups").innerHTML = groupNumbers.map((group) => {
      const members = grouped[group].sort((a, b) => Number(a.No) - Number(b.No));
      const rowsHtml = members.map(studentRowHtml).join("");

      return `
        <section class="group" data-group="${escapeHtml(group)}">
          <div class="group-header">
            <h3>Group ${escapeHtml(group)}</h3>
            <div class="group-tools">
              <span class="count">${members.length} Students</span>
              <button type="button" class="add-row" data-group="${escapeHtml(group)}">+ Row</button>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th class="col-no">No</th>
                <th class="col-name">Full Name</th>
                <th class="col-matric">Matric No</th>
                <th class="col-dept">Department</th>
                <th class="col-level">Level</th>
                <th class="col-score">Score</th>
                <th class="col-action"></th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </section>
      `;
    }).join("");
  }

  function getEditableRows() {
    return Array.from(document.querySelectorAll("tbody tr")).map((row) => {
      const record = { Group: row.dataset.group || "" };
      row.querySelectorAll("[data-field]").forEach((cell) => {
        record[cell.dataset.field] = cell.textContent.trim();
      });
      return record;
    });
  }

  let undoStack = [];
  let redoStack = [];
  let lastSnapshot = "";
  let inputTimer = null;

  function cloneRows(rows) {
    return rows.map((row) => ({ ...row }));
  }

  function snapshotRows() {
    return JSON.stringify(getEditableRows());
  }

  function restoreRowsFromSnapshot(snapshot) {
    renderGroups(JSON.parse(snapshot));
    updateCounts();
    lastSnapshot = snapshot;
    updateHistoryButtons();
    autoSave(JSON.parse(snapshot), false);
  }

  function updateHistoryButtons() {
    document.getElementById("undoButton").disabled = undoStack.length === 0;
    document.getElementById("redoButton").disabled = redoStack.length === 0;
  }

  function autoSave(rows, notify = true) {
    try {
      window.ProjectStore.saveProjectRows(projectId, rows);
      if (notify) setSaveStatus(`Auto-saved ${timestamp()}`);
    } catch (error) {
      setSaveStatus("Auto-save failed", true);
    }
  }

  function pushHistory() {
    const snapshot = snapshotRows();
    if (snapshot === lastSnapshot) return;
    undoStack.push(lastSnapshot);
    redoStack = [];
    lastSnapshot = snapshot;
    updateHistoryButtons();
    autoSave(JSON.parse(snapshot));
  }

  function scheduleHistoryPush() {
    clearTimeout(inputTimer);
    inputTimer = setTimeout(pushHistory, 350);
  }

  function flushPendingHistory() {
    clearTimeout(inputTimer);
    inputTimer = null;
    pushHistory();
  }

  function undoChange() {
    flushPendingHistory();
    if (!undoStack.length) return;
    const current = snapshotRows();
    const previous = undoStack.pop();
    redoStack.push(current);
    restoreRowsFromSnapshot(previous);
  }

  function redoChange() {
    flushPendingHistory();
    if (!redoStack.length) return;
    const current = snapshotRows();
    const next = redoStack.pop();
    undoStack.push(current);
    restoreRowsFromSnapshot(next);
  }

  function initializeHistory(rows) {
    undoStack = [];
    redoStack = [];
    lastSnapshot = JSON.stringify(cloneRows(rows));
    updateHistoryButtons();
  }

  function updateCounts() {
    const allRows = document.querySelectorAll("tbody tr");
    const groupSections = document.querySelectorAll(".group");
    document.getElementById("totalStudents").textContent = `${allRows.length} Students`;
    document.getElementById("totalGroups").textContent = `${groupSections.length} Groups`;

    groupSections.forEach((groupSection) => {
      const count = groupSection.querySelectorAll("tbody tr").length;
      const label = groupSection.querySelector(".count");
      if (label) label.textContent = `${count} Students`;
    });
  }

  function addRowToGroup(group) {
    flushPendingHistory();
    const button = Array.from(document.querySelectorAll(".add-row"))
      .find((candidate) => candidate.dataset.group === group);
    const groupSection = button ? button.closest(".group") : null;
    const tbody = groupSection ? groupSection.querySelector("tbody") : null;
    if (!tbody) return;

    const existingNumbers = Array.from(tbody.querySelectorAll('[data-field="No"]'))
      .map((cell) => Number(cell.textContent.trim()))
      .filter((value) => Number.isFinite(value));
    const nextNumber = existingNumbers.length ? Math.max(...existingNumbers) + 1 : 1;

    tbody.insertAdjacentHTML("beforeend", studentRowHtml({
      Group: group,
      No: nextNumber,
      "Full Name": "",
      "Matric No": "",
      Department: "Computer Science",
      Level: "200",
      Score: ""
    }));

    updateCounts();
    const addedNameCell = tbody.lastElementChild.querySelector('[data-field="Full Name"]');
    if (addedNameCell) addedNameCell.focus();
    pushHistory();
  }

  function addGroup() {
    flushPendingHistory();
    const rows = getEditableRows();
    const groupNumbers = Array.from(new Set(rows.map((row) => row.Group)))
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value));
    const nextGroup = String(groupNumbers.length ? Math.max(...groupNumbers) + 1 : 1);

    rows.push({
      Group: nextGroup,
      No: "1",
      "Full Name": "",
      "Matric No": "",
      Department: "Computer Science",
      Level: "200",
      Score: ""
    });

    renderGroups(rows);
    updateCounts();
    const target = document.querySelector(`.group[data-group="${nextGroup}"] [data-field="Full Name"]`);
    if (target) target.focus();
    pushHistory();
  }

  function removeRow(button) {
    flushPendingHistory();
    const row = button.closest("tr");
    if (!row) return;

    const section = row.closest(".group");
    row.remove();
    if (section && section.querySelectorAll("tbody tr").length === 0) {
      section.remove();
    }

    updateCounts();
    pushHistory();
  }

  function moveEditableFocus(currentCell, direction) {
    const currentRow = currentCell.closest("tr");
    const currentTable = currentCell.closest("table");
    if (!currentRow || !currentTable) return;

    const rowCells = Array.from(currentRow.querySelectorAll("[data-field]"));
    const currentColumn = rowCells.indexOf(currentCell);
    let targetCell = null;

    if (direction === "left" || direction === "right") {
      const offset = direction === "left" ? -1 : 1;
      targetCell = rowCells[currentColumn + offset];
    }

    if (direction === "up" || direction === "down") {
      const bodyRows = Array.from(currentTable.querySelectorAll("tbody tr"));
      const rowIndex = bodyRows.indexOf(currentRow);
      const targetRow = bodyRows[rowIndex + (direction === "up" ? -1 : 1)];
      if (targetRow) {
        targetCell = targetRow.querySelectorAll("[data-field]")[currentColumn];
      }
    }

    if (targetCell) {
      targetCell.focus();
      document.getSelection().collapse(targetCell, targetCell.textContent.length);
    }
  }

  function pdfEscape(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function textWidth(value, size) {
    return String(value).length * size * 0.54;
  }

  function wrapPdfText(value, maxWidth, size) {
    const words = String(value || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [""];

    const lines = [];
    let current = words[0];

    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (textWidth(next, size) <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);

    return lines;
  }

  function makePdf(rows) {
    const pageWidth = 595.28;
    const pageHeight = 841.89;
    const margin = 34;
    const tableWidth = pageWidth - margin * 2;
    const columns = [
      { key: "No", label: "No", width: 32, align: "center" },
      { key: "Full Name", label: "Full Name", width: 188 },
      { key: "Matric No", label: "Matric No", width: 100 },
      { key: "Department", label: "Department", width: 110 },
      { key: "Level", label: "Level", width: 46, align: "center" },
      { key: "Score", label: "Score", width: 51, align: "center" }
    ];
    const pages = [];
    let commands = [];
    let y = 0;
    let pageNumber = 0;

    function cmd(value) {
      commands.push(value);
    }

    function fillRect(x, topY, width, height, color) {
      cmd(`${color} rg ${x.toFixed(2)} ${(topY - height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`);
    }

    function strokeRect(x, topY, width, height, color, lineWidth = 0.6) {
      cmd(`${lineWidth} w ${color} RG ${x.toFixed(2)} ${(topY - height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`);
    }

    function writeText(text, x, baseline, size, color = "0.12 0.16 0.22", bold = false) {
      const font = bold ? "F2" : "F1";
      cmd(`BT /${font} ${size} Tf ${color} rg ${x.toFixed(2)} ${baseline.toFixed(2)} Td (${pdfEscape(text)}) Tj ET`);
    }

    function writeCentered(text, x, width, baseline, size, color = "0.12 0.16 0.22", bold = false) {
      const start = x + (width - textWidth(text, size)) / 2;
      writeText(text, start, baseline, size, color, bold);
    }

    const groupTotal = new Set(rows.map((row) => row.Group)).size;

    function addPage() {
      if (commands.length) {
        writeText(`Page ${pageNumber}`, pageWidth - margin - 42, 22, 8, "0.42 0.45 0.50");
        pages.push(commands.join("\n"));
      }

      pageNumber += 1;
      commands = [];
      fillRect(0, pageHeight, pageWidth, 64, "0.95 0.45 0.09");
      writeText("Computer Science 200 Level Student Groups", margin, pageHeight - 28, 18, "1 1 1", true);
      writeText(`${rows.length} Students  |  ${groupTotal} Groups  |  Department: Computer Science`, margin, pageHeight - 48, 9.5, "1 1 1");
      y = pageHeight - 86;
    }

    function drawTableHeader() {
      fillRect(margin, y, tableWidth, 21, "1 0.93 0.84");
      strokeRect(margin, y, tableWidth, 21, "0.99 0.70 0.42");
      let x = margin;
      columns.forEach((column) => {
        writeText(column.label, x + 6, y - 14, 8.5, "0.76 0.25 0.05", true);
        x += column.width;
      });
      y -= 21;
    }

    function ensureSpace(height, repeatHeader = false) {
      if (y - height < 44) {
        addPage();
        if (repeatHeader) drawTableHeader();
      }
    }

    function drawGroupHeader(group, count) {
      ensureSpace(52, false);
      fillRect(margin, y, tableWidth, 26, "0.99 0.36 0.05");
      writeText(`Group ${group}`, margin + 10, y - 17, 12, "1 1 1", true);
      writeText(`${count} Students`, pageWidth - margin - 78, y - 17, 9.5, "1 1 1", true);
      y -= 28;
      drawTableHeader();
    }

    function drawRow(student, index) {
      const nameLines = wrapPdfText(student["Full Name"], columns[1].width - 12, 9.5);
      const rowHeight = Math.max(20, 12 + nameLines.length * 10);
      ensureSpace(rowHeight, true);

      if (index % 2 === 1) {
        fillRect(margin, y, tableWidth, rowHeight, "1 0.98 0.95");
      }
      strokeRect(margin, y, tableWidth, rowHeight, "1 0.89 0.77", 0.35);

      let x = margin;
      columns.forEach((column, columnIndex) => {
        const value = student[column.key] || "";
        if (columnIndex === 1) {
          nameLines.forEach((line, lineIndex) => {
            writeText(line, x + 6, y - 14 - lineIndex * 10, 9.5, "0.12 0.16 0.22", true);
          });
        } else if (column.align === "center") {
          writeCentered(value, x, column.width, y - 14, 9, "0.12 0.16 0.22");
        } else {
          writeText(value, x + 6, y - 14, 9, "0.12 0.16 0.22");
        }
        x += column.width;
      });
      y -= rowHeight;
    }

    const grouped = rows.reduce((collection, row) => {
      if (!collection[row.Group]) collection[row.Group] = [];
      collection[row.Group].push(row);
      return collection;
    }, {});

    addPage();
    Object.keys(grouped).sort(groupSort).forEach((group) => {
      const members = grouped[group].sort((a, b) => Number(a.No) - Number(b.No));
      drawGroupHeader(group, members.length);
      members.forEach(drawRow);
      y -= 12;
    });

    if (commands.length) {
      writeText(`Page ${pageNumber}`, pageWidth - margin - 42, 22, 8, "0.42 0.45 0.50");
      pages.push(commands.join("\n"));
    }

    const objects = [];
    function addObject(content) {
      objects.push(content);
      return objects.length;
    }

    const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
    const pagesId = addObject("");
    const fontRegularId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const fontBoldId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
    const pageIds = [];

    pages.forEach((content) => {
      const contentId = addObject(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`);
      pageIds.push(pageId);
    });

    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((object, index) => {
      offsets.push(pdf.length);
      pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return pdf;
  }

  function downloadPdf(rows) {
    const pdf = makePdf(rows);
    const blob = new Blob([pdf], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-groups-project.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function saveProject() {
    flushPendingHistory();
    const rows = getEditableRows();
    window.ProjectStore.saveProjectRows(projectId, rows);
    setSaveStatus(`Saved ${timestamp()}`);
  }

  document.getElementById("groups").addEventListener("click", (event) => {
    const addButton = event.target.closest(".add-row");
    if (addButton) {
      addRowToGroup(addButton.dataset.group);
      return;
    }

    const removeButton = event.target.closest(".remove-row");
    if (removeButton) removeRow(removeButton);
  });

  document.getElementById("groups").addEventListener("input", (event) => {
    if (event.target.matches("[contenteditable='true']")) scheduleHistoryPush();
  });

  document.getElementById("groups").addEventListener("focusout", (event) => {
    if (event.target.matches("[contenteditable='true']")) flushPendingHistory();
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === "z") {
      event.preventDefault();
      if (event.shiftKey) redoChange();
      else undoChange();
    }

    if ((event.ctrlKey || event.metaKey) && key === "y") {
      event.preventDefault();
      redoChange();
    }
  });

  document.getElementById("groups").addEventListener("keydown", (event) => {
    const directions = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down"
    };
    const direction = directions[event.key];
    if (!direction || !event.target.matches("[contenteditable='true']")) return;

    event.preventDefault();
    flushPendingHistory();
    moveEditableFocus(event.target, direction);
  });

  document.getElementById("undoButton").addEventListener("click", undoChange);
  document.getElementById("redoButton").addEventListener("click", redoChange);
  document.getElementById("addGroupButton").addEventListener("click", addGroup);
  document.getElementById("saveProjectButton").addEventListener("click", saveProject);
  document.getElementById("downloadPdf").addEventListener("click", () => {
    flushPendingHistory();
    downloadPdf(getEditableRows());
  });

  window.addEventListener("beforeunload", flushPendingHistory);

  renderGroups(students);
  updateCounts();
  initializeHistory(getEditableRows());
  setSaveStatus(`Loaded ${timestamp()}`);
})();
