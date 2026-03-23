const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '../data/applications.json');

function load() {
  if (!fs.existsSync(FILE)) return [];
  try { return JSON.parse(fs.readFileSync(FILE, 'utf-8')); } catch { return []; }
}

function save(apps) {
  fs.writeFileSync(FILE, JSON.stringify(apps, null, 2));
}

function saveApplication(entry) {
  const apps = load();
  const duplicate = apps.find(
    a => a.company.toLowerCase() === entry.company.toLowerCase() &&
         a.role.toLowerCase() === entry.role.toLowerCase()
  );
  if (duplicate) return { saved: false, reason: 'Duplicate application' };

  const record = {
    id: Date.now(),
    company: entry.company,
    role: entry.role,
    url: entry.url,
    status: entry.status || 'Applied',
    matchScore: entry.matchScore || null,
    coverLetter: entry.coverLetter || null,
    date: new Date().toISOString(),
    screenshot: entry.screenshot || null,
    notes: entry.notes || ''
  };
  apps.push(record);
  save(apps);
  return { saved: true, record };
}

function getApplications()       { return load(); }
function updateStatus(id, status) {
  const apps = load();
  const idx = apps.findIndex(a => a.id === Number(id));
  if (idx === -1) return false;
  apps[idx].status = status;
  save(apps);
  return true;
}
function updateNotes(id, notes) {
  const apps = load();
  const idx = apps.findIndex(a => a.id === Number(id));
  if (idx === -1) return false;
  apps[idx].notes = notes;
  save(apps);
  return true;
}
function deleteApplication(id) {
  const apps = load().filter(a => a.id !== Number(id));
  save(apps);
  return true;
}
function getStats() {
  const apps = load();
  return {
    total: apps.length,
    applied: apps.filter(a => a.status === 'Applied').length,
    interview: apps.filter(a => a.status === 'Interview').length,
    rejected: apps.filter(a => a.status === 'Rejected').length,
    offer: apps.filter(a => a.status === 'Offer').length,
    today: apps.filter(a => new Date(a.date).toDateString() === new Date().toDateString()).length
  };
}

module.exports = { saveApplication, getApplications, updateStatus, updateNotes, deleteApplication, getStats };
