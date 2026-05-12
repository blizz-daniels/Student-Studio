(function () {
  "use strict";

  const historyList = document.getElementById("historyList");
  const projectNameInput = document.getElementById("projectNameInput");
  const createProjectButton = document.getElementById("createProjectButton");
  const refreshHistoryButton = document.getElementById("refreshHistoryButton");
  const DEFAULT_PROJECT_NAME = "Default Project - Computer Science 200 Level";

  function formatDate(value) {
    return new Date(value).toLocaleString();
  }

  function ensureDefaultProject() {
    const projects = window.ProjectStore.listProjects();
    const hasDefault = projects.some((project) => project.name === DEFAULT_PROJECT_NAME);
    if (hasDefault) return;
    const rows = window.parseCsv(window.DEFAULT_STUDENTS_CSV);
    window.ProjectStore.createProject(DEFAULT_PROJECT_NAME, rows);
  }

  function isDefaultProject(project) {
    return project && project.name === DEFAULT_PROJECT_NAME;
  }

  function openProject(projectId) {
    window.location.href = `pages/editor.html?project=${encodeURIComponent(projectId)}`;
  }

  function renderHistory() {
    const projects = window.ProjectStore.listProjects();
    if (!projects.length) {
      historyList.innerHTML = `
        <div class="history-empty">
          No projects yet. Create your first project to begin editing groups and scores.
        </div>
      `;
      return;
    }

    historyList.innerHTML = projects.map((project) => `
      <article class="history-item" data-project="${project.id}">
        <h3>${project.name}</h3>
        <div class="meta">
          <span>${project.studentCount} students</span>
          <span>${project.groupCount} groups</span>
          <span>Created: ${formatDate(project.createdAt)}</span>
          <span>Updated: ${formatDate(project.updatedAt)}</span>
        </div>
        <div class="history-actions">
          <button type="button" class="open-project">Open</button>
          ${isDefaultProject(project) ? "" : '<button type="button" class="danger delete-project">Delete</button>'}
        </div>
      </article>
    `).join("");
  }

  function createProject() {
    const name = projectNameInput.value.trim() || `Score Project ${new Date().toLocaleDateString()}`;
    const rows = [];
    const project = window.ProjectStore.createProject(name, rows);
    openProject(project.id);
  }

  createProjectButton.addEventListener("click", createProject);
  projectNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") createProject();
  });

  refreshHistoryButton.addEventListener("click", renderHistory);

  historyList.addEventListener("click", (event) => {
    const item = event.target.closest(".history-item");
    if (!item) return;
    const projectId = item.dataset.project;

    if (event.target.closest(".open-project")) {
      openProject(projectId);
      return;
    }

    if (event.target.closest(".delete-project")) {
      const project = window.ProjectStore.getProject(projectId);
      if (!project || isDefaultProject(project)) return;
      const confirmed = window.confirm("Delete this project from history?");
      if (!confirmed) return;
      window.ProjectStore.deleteProject(projectId);
      renderHistory();
    }
  });

  ensureDefaultProject();
  renderHistory();
})();
