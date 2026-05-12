(function () {
  "use strict";

  const PROJECT_INDEX_KEY = "sgm_projects_index_v1";
  const PROJECT_DATA_PREFIX = "sgm_project_data_v1_";

  function safeParse(value, fallback) {
    try {
      return JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }

  function sanitizeRows(rows) {
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => ({
      Group: String(row.Group || "").trim(),
      No: String(row.No || "").trim(),
      "Full Name": String(row["Full Name"] || "").trim(),
      "Matric No": String(row["Matric No"] || "").trim(),
      Department: String(row.Department || "Computer Science").trim(),
      Level: String(row.Level || "200").trim(),
      Score: String(row.Score || "").trim()
    }));
  }

  function summarizeRows(rows) {
    const groups = new Set(
      rows
        .map((row) => String(row.Group || "").trim())
        .filter(Boolean)
    );

    return {
      studentCount: rows.length,
      groupCount: groups.size
    };
  }

  function saveProjectIndex(list) {
    localStorage.setItem(PROJECT_INDEX_KEY, JSON.stringify(list));
  }

  function listProjects() {
    const list = safeParse(localStorage.getItem(PROJECT_INDEX_KEY), []);
    return Array.isArray(list)
      ? list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      : [];
  }

  function getProject(projectId) {
    return listProjects().find((project) => project.id === projectId) || null;
  }

  function loadProjectRows(projectId) {
    return sanitizeRows(
      safeParse(localStorage.getItem(`${PROJECT_DATA_PREFIX}${projectId}`), [])
    );
  }

  function saveProjectRows(projectId, rows) {
    const cleanedRows = sanitizeRows(rows);
    localStorage.setItem(`${PROJECT_DATA_PREFIX}${projectId}`, JSON.stringify(cleanedRows));

    const projects = listProjects();
    const existing = projects.find((project) => project.id === projectId);
    if (existing) {
      const summary = summarizeRows(cleanedRows);
      existing.updatedAt = new Date().toISOString();
      existing.studentCount = summary.studentCount;
      existing.groupCount = summary.groupCount;
      saveProjectIndex(projects);
    }

    return cleanedRows;
  }

  function createProject(name, rows) {
    const cleanedRows = sanitizeRows(rows);
    const now = new Date().toISOString();
    const summary = summarizeRows(cleanedRows);
    const project = {
      id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: String(name || "Untitled Project").trim() || "Untitled Project",
      createdAt: now,
      updatedAt: now,
      studentCount: summary.studentCount,
      groupCount: summary.groupCount
    };

    localStorage.setItem(`${PROJECT_DATA_PREFIX}${project.id}`, JSON.stringify(cleanedRows));
    const projects = listProjects();
    projects.push(project);
    saveProjectIndex(projects);

    return project;
  }

  function deleteProject(projectId) {
    localStorage.removeItem(`${PROJECT_DATA_PREFIX}${projectId}`);
    const remaining = listProjects().filter((project) => project.id !== projectId);
    saveProjectIndex(remaining);
  }

  function renameProject(projectId, nextName) {
    const projects = listProjects();
    const project = projects.find((entry) => entry.id === projectId);
    if (!project) return null;
    project.name = String(nextName || "").trim() || project.name;
    project.updatedAt = new Date().toISOString();
    saveProjectIndex(projects);
    return project;
  }

  window.ProjectStore = {
    listProjects,
    getProject,
    loadProjectRows,
    saveProjectRows,
    createProject,
    deleteProject,
    renameProject
  };
})();
