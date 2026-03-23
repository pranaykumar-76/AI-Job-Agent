const express = require('express');
const path = require('path');
const fs = require('fs');
const { getApplications, updateStatus, updateNotes, deleteApplication, getStats } = require('../utils/tracker');

const app = express();
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/config.json')));
const PORT = config.dashboard.port || 3000;

app.use(express.json());
app.use('/screenshots', express.static(path.join(__dirname, '../screenshots')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/applications',           (req, res) => res.json(getApplications()));
app.get('/api/stats',                  (req, res) => res.json(getStats()));
app.patch('/api/applications/:id/status', (req, res) => res.json({ ok: updateStatus(req.params.id, req.body.status) }));
app.patch('/api/applications/:id/notes',  (req, res) => res.json({ ok: updateNotes(req.params.id, req.body.notes) }));
app.delete('/api/applications/:id',       (req, res) => res.json({ ok: deleteApplication(req.params.id) }));

app.get('/api/jobs', (req, res) => {
  const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/jobs.json')));
  res.json(jobs);
});
app.post('/api/jobs', (req, res) => {
  const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/jobs.json')));
  const newJob = { ...req.body, addedAt: new Date().toISOString() };
  jobs.push(newJob);
  fs.writeFileSync(path.join(__dirname, '../data/jobs.json'), JSON.stringify(jobs, null, 2));
  res.json({ ok: true, job: newJob });
});
app.delete('/api/jobs/:index', (req, res) => {
  const jobs = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/jobs.json')));
  jobs.splice(Number(req.params.index), 1);
  fs.writeFileSync(path.join(__dirname, '../data/jobs.json'), JSON.stringify(jobs, null, 2));
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`\n✅  Dashboard → http://localhost:${PORT}\n`);
  try { require('open')(`http://localhost:${PORT}`); } catch {}
});
