export const STATUSES = ['Complete', 'In Progress', 'Planning', 'Blocked'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const RISKS = ['Clear', 'Low', 'Medium', 'High', 'Critical'];
export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_PROJECTS = 1000;
const fields = ['name', 'status', 'priority', 'owner', 'progress', 'risk', 'dueDate', 'blocker', 'nextAction', 'description'];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const requireThat = (condition, message) => { if (!condition) throw new Error(message); };
function keys(value, allowed, label) {
  requireThat(object(value), `${label} must be an object.`);
  for (const key of Object.keys(value)) requireThat(allowed.includes(key), `${label}: unsupported field "${key}".`);
}
function text(value, label, required = false, limit = 10000) {
  if (!required && (value === undefined || value === null)) return '';
  requireThat(typeof value === 'string' && value.length <= limit && (!required || value.trim().length > 0), `${label} must be ${required ? 'non-empty ' : ''}text (at most ${limit} characters).`);
  return value;
}
function dateOnly(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0,10) === value;
}
export function validateSnapshot(input) {
  keys(input, ['lastUpdated', 'systemName', 'projects'], 'Snapshot');
  requireThat(typeof input.lastUpdated === 'string' && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(input.lastUpdated) && dateOnly(input.lastUpdated.slice(0,10)) && Number.isFinite(Date.parse(input.lastUpdated)), 'lastUpdated must be a valid ISO date-time with a timezone.');
  const systemName = text(input.systemName, 'systemName', true, 200);
  requireThat(Array.isArray(input.projects) && input.projects.length <= MAX_PROJECTS, `projects must be an array of at most ${MAX_PROJECTS} records.`);
  const projects = input.projects.map((project, index) => {
    const label = `Project ${index + 1}`;
    keys(project, fields, label);
    const name = text(project.name, `${label} name`, true, 200);
    for (const [field, allowed] of [['status',STATUSES], ['priority',PRIORITIES], ['risk',RISKS]]) requireThat(allowed.includes(project[field]), `${label} ${field} must be one of: ${allowed.join(', ')}.`);
    requireThat(typeof project.progress === 'number' && Number.isFinite(project.progress) && project.progress >= 0 && project.progress <= 100, `${label} progress must be a number between 0 and 100.`);
    const dueDate = project.dueDate ?? '';
    requireThat(dueDate === '' || dateOnly(dueDate), `${label} dueDate must be a valid YYYY-MM-DD date, null, or omitted.`);
    return {
      name, status: project.status, priority: project.priority, risk: project.risk, progress: project.progress,
      owner: text(project.owner, `${label} owner`, false, 200) || 'Unassigned', dueDate,
      blocker: text(project.blocker, `${label} blocker`), nextAction: text(project.nextAction, `${label} nextAction`),
      description: text(project.description, `${label} description`),
    };
  });
  return { lastUpdated: input.lastUpdated, systemName, projects };
}
export function parseSnapshot(source) {
  requireThat(new TextEncoder().encode(source).length <= MAX_BYTES, 'Snapshot files must be 2 MiB or smaller.');
  let data;
  try { data = JSON.parse(source); }
  catch { throw new Error('This file is not valid JSON.'); }
  return validateSnapshot(data);
}
export function selectProjects(projects, filters = {}, column = null, direction = 'asc') {
  const query = (filters.search || '').trim().toLowerCase();
  const selected = projects.filter(project => (!query || [project.name, project.owner, project.description].some(value => value.toLowerCase().includes(query))) && (!filters.status || project.status === filters.status) && (!filters.priority || project.priority === filters.priority));
  if (column) selected.sort((a,b) => {
    const value = column === 'progress' ? a[column] - b[column] : String(a[column]).localeCompare(String(b[column]), undefined, { sensitivity: 'base' });
    return direction === 'desc' ? -value : value;
  });
  return selected;
}
export function summarize(projects) {
  const counts = Object.fromEntries(STATUSES.map(status => [status, 0]));
  for (const project of projects) counts[project.status]++;
  return { total: projects.length, counts, average: projects.length ? Math.round(projects.reduce((sum,project)=>sum + project.progress,0)/projects.length) : 0 };
}
