/**
 * PROJECT DASHBOARD - JavaScript Logic
 * Handles data loading, filtering, sorting, and UI interactions
 */

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

import { parseSnapshot, validateSnapshot, selectProjects, summarize, MAX_BYTES } from './snapshot.js';
import demo from './examples/demo.json' with { type: 'json' };

const state = {
    snapshot: null,
    filteredProjects: [],
    sortColumn: null,
    sortDirection: 'asc',
    filters: { search: '', status: '', priority: '' }
};
let loadRequest = 0;

function showError(error) {
    const banner = document.getElementById('loadError');
    banner.textContent = `Could not load snapshot: ${error.message} ${state.snapshot ? 'The current snapshot was retained.' : 'No snapshot is loaded.'}`;
    banner.hidden = false;
}
function loadSnapshot(snapshot, source) {
    closeModal();
    state.snapshot = snapshot;
    state.filters = { search: '', status: '', priority: '' };
    state.sortColumn = null; state.sortDirection = 'asc';
    document.getElementById('searchInput').value = '';
    document.getElementById('snapshotName').textContent = snapshot.systemName;
    document.getElementById('loadError').hidden = true;
    document.getElementById('loadStatus').textContent = `${snapshot.projects.length} projects · ${source} · recorded snapshot`;
    updateLastUpdatedDisplay(new Date(snapshot.lastUpdated));
    updateFilterButtons();
    applyFilters();
}
function loadExample() {
    loadRequest++;
    try { loadSnapshot(validateSnapshot(demo), 'Fictional example'); }
    catch (error) { showError(error); }
}
async function loadFile(file) {
    const request = ++loadRequest;
    try {
        if (file.size > MAX_BYTES) throw new Error('Snapshot files must be 2 MiB or smaller.');
        const snapshot = parseSnapshot(await file.text());
        if (request === loadRequest) loadSnapshot(snapshot, file.name);
    } catch (error) { if (request === loadRequest) showError(error); }
}

function updateLastUpdatedDisplay(date) {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    };
    const formatted = date.toLocaleString('en-US', options);
    document.getElementById('lastUpdated').textContent = formatted;
}

// ============================================================================
// FILTERING & SEARCH
// ============================================================================

function applyFilters() {
    state.filteredProjects = selectProjects(state.snapshot?.projects ?? [], state.filters, state.sortColumn, state.sortDirection);
    document.querySelectorAll('th.sortable').forEach(header => {
        header.setAttribute('aria-sort', header.dataset.sort === state.sortColumn ? (state.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none');
    });
    updateTable(); updateStatistics();
}

// ============================================================================
// TABLE RENDERING
// ============================================================================

function updateTable() {
    const tbody = document.getElementById('projectsTableBody');
    tbody.innerHTML = '';

    const projects = state.filteredProjects;

    if (projects.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-tertiary);">
                    No projects found matching your filters
                </td>
            </tr>
        `;
        return;
    }

    projects.forEach(project => {
        const row = createTableRow(project);
        tbody.appendChild(row);
    });
}

function createTableRow(project) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>
            <button class="project-link" type="button">${escapeHtml(project.name)}</button>
        </td>
        <td>
            ${createStatusBadge(project.status)}
        </td>
        <td>
            ${createPriorityBadge(project.priority)}
        </td>
        <td>
            <span style="color: var(--text-secondary);">${escapeHtml(project.owner)}</span>
        </td>
        <td>
            <div style="width: 120px;">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
                <div class="progress-text">${project.progress}%</div>
            </div>
        </td>
        <td>
            ${createRiskIndicator(project.risk)}
        </td>
        <td>
            <span style="color: var(--text-secondary);">${escapeHtml(project.dueDate || '-')}</span>
        </td>
    `;

    row.querySelector('.project-link').setAttribute('aria-label', `View ${project.name}`);
    row.querySelector('.project-link').onclick = () => showProjectModal(project);
    return row;
}

function createStatusBadge(status) {
    const statusClass = status.toLowerCase().replace(' ', '-');
    const statusEmojis = {
        'Complete': '✓',
        'In Progress': '▶',
        'Planning': '○',
        'Blocked': '⚠'
    };

    const emoji = statusEmojis[status] || '';
    return `<span class="status-badge ${statusClass === 'in-progress' ? 'progress' : statusClass}">
                ${emoji} ${status}
            </span>`;
}

function createPriorityBadge(priority) {
    const priorityClass = priority.toLowerCase();
    return `<span class="priority-badge ${priorityClass}">
                ${priority}
            </span>`;
}

function createRiskIndicator(risk) {
    const riskClass = risk.toLowerCase();
    return `<span class="risk-text">
                <span class="risk-circle ${riskClass}"></span>
                ${risk}
            </span>`;
}

// ============================================================================
// STATISTICS
// ============================================================================

function updateStatistics() {
    const summary = summarize(state.filteredProjects);
    document.getElementById('statTotal').textContent = summary.total;
    document.getElementById('statAvgProgress').textContent = `${summary.average}%`;
    for (const [status, suffix] of [['Complete','Complete'], ['In Progress','InProgress'], ['Planning','Planning'], ['Blocked','Blocked']]) {
        const count = summary.counts[status];
        document.getElementById(`stat${suffix}`).textContent = count;
        document.getElementById(`stat${suffix}Percent`).textContent = `${summary.total ? Math.round(count / summary.total * 100) : 0}%`;
    }
}

// ============================================================================
// MODAL
// ============================================================================

function showProjectModal(project) {
    const modal = document.getElementById('projectModal');
    const modalBody = document.getElementById('modalBody');

    modalBody.innerHTML = `
        <h2 id="detailTitle">${escapeHtml(project.name)}</h2>

        <div class="detail-group">
            <div class="detail-label">Status</div>
            <div class="detail-status">
                ${createStatusBadge(project.status)}
            </div>
        </div>

        <div class="detail-group">
            <div class="detail-label">Priority</div>
            <div class="detail-value">
                ${createPriorityBadge(project.priority)}
            </div>
        </div>

        <div class="detail-group">
            <div class="detail-label">Owner</div>
            <div class="detail-value">${escapeHtml(project.owner)}</div>
        </div>

        <div class="detail-group">
            <div class="detail-label">Progress</div>
            <div class="detail-value">
                <div class="progress-bar" style="margin-bottom: 8px;">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
                <div class="progress-text">${project.progress}% Complete</div>
            </div>
        </div>

        <div class="detail-group">
            <div class="detail-label">Risk Level</div>
            <div class="detail-value">
                ${createRiskIndicator(project.risk)}
            </div>
        </div>

        <div class="detail-group">
            <div class="detail-label">Due Date</div>
            <div class="detail-value">${escapeHtml(project.dueDate || 'TBD')}</div>
        </div>

        ${project.blocker ? `
            <div class="detail-group">
                <div class="detail-label">Blocker</div>
                <div class="detail-value" style="color: var(--status-blocked);">
                    ⚠ ${escapeHtml(project.blocker)}
                </div>
            </div>
        ` : ''}

        ${project.nextAction ? `
            <div class="detail-group">
                <div class="detail-label">Next Action</div>
                <div class="detail-value">${escapeHtml(project.nextAction)}</div>
            </div>
        ` : ''}

        ${project.description ? `
            <div class="detail-group">
                <div class="detail-label">Description</div>
                <div class="detail-value">${escapeHtml(project.description)}</div>
            </div>
        ` : ''}
    `;

    modal.showModal();
    document.getElementById('modalCloseBtn').focus();
}

function closeModal() {
    const modal = document.getElementById('projectModal');
    modal.close();
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

function updateFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(button => {
        const active = state.filters[button.dataset.filter] === button.dataset.value;
        button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
}
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', event => {
        state.filters.search = event.target.value; applyFilters();
    });
    document.querySelectorAll('.filter-btn').forEach(button => button.onclick = () => {
        const { filter, value } = button.dataset;
        state.filters[filter] = state.filters[filter] === value ? '' : value;
        updateFilterButtons(); applyFilters();
    });
    document.querySelectorAll('th.sortable').forEach(header => header.querySelector('button').onclick = () => {
        const column = header.dataset.sort;
        state.sortDirection = state.sortColumn === column && state.sortDirection === 'asc' ? 'desc' : 'asc';
        state.sortColumn = column; applyFilters();
    });
    document.getElementById('modalCloseBtn').onclick = closeModal;
    const modal = document.getElementById('projectModal');
    modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
    const input = document.getElementById('snapshotFile');
    document.getElementById('openSnapshot').onclick = () => input.click();
    input.onchange = () => { const file = input.files[0]; input.value = ''; if (file) loadFile(file); };
    document.getElementById('loadExample').onclick = loadExample;
}

// ============================================================================
// UTILITIES
// ============================================================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function initialize() {
    setupEventListeners();
    loadExample();
}
initialize();
