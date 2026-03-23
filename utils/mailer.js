const nodemailer = require('nodemailer');
const { warn, success } = require('./logger');

let transporter = null;

function init(config) {
  if (!config.email.enabled) return;
  transporter = nodemailer.createTransport({
    service: config.email.service,
    auth: { user: config.email.user, pass: config.email.pass }
  });
}

async function sendApplicationAlert(job, config) {
  if (!transporter || !config.email.enabled) return;
  try {
    await transporter.sendMail({
      from: `"AI Job Agent" <${config.email.user}>`,
      to: config.email.notifyTo,
      subject: `✅ Applied to ${job.role} at ${job.company}`,
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:0 auto">
          <h2 style="color:#10b981">Application Submitted!</h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:8px;color:#6b7280">Company</td><td style="padding:8px;font-weight:600">${job.company}</td></tr>
            <tr style="background:#f9fafb"><td style="padding:8px;color:#6b7280">Role</td><td style="padding:8px;font-weight:600">${job.role}</td></tr>
            <tr><td style="padding:8px;color:#6b7280">Status</td><td style="padding:8px"><span style="background:#d1fae5;color:#065f46;padding:2px 10px;border-radius:20px;font-size:13px">Applied</span></td></tr>
            <tr style="background:#f9fafb"><td style="padding:8px;color:#6b7280">Time</td><td style="padding:8px">${new Date().toLocaleString('en-IN')}</td></tr>
            ${job.matchScore ? `<tr><td style="padding:8px;color:#6b7280">Match Score</td><td style="padding:8px;font-weight:600;color:#10b981">${job.matchScore}%</td></tr>` : ''}
          </table>
          <p style="margin-top:20px;color:#6b7280;font-size:13px">View your dashboard at <a href="http://localhost:3000">localhost:3000</a></p>
        </div>
      `
    });
    success(`Email sent for: ${job.company}`);
  } catch (e) {
    warn(`Email failed: ${e.message}`);
  }
}

async function sendDailySummary(stats, config) {
  if (!transporter || !config.email.enabled) return;
  try {
    await transporter.sendMail({
      from: `"AI Job Agent" <${config.email.user}>`,
      to: config.email.notifyTo,
      subject: `📊 Daily Job Report — ${new Date().toLocaleDateString('en-IN')}`,
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:0 auto">
          <h2 style="color:#6366f1">Daily Job Report</h2>
          <p style="color:#6b7280">${new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:20px 0">
            <div style="background:#f0fdf4;padding:16px;border-radius:8px;text-align:center">
              <div style="font-size:28px;font-weight:700;color:#10b981">${stats.today}</div>
              <div style="color:#6b7280;font-size:13px">Applied Today</div>
            </div>
            <div style="background:#eff6ff;padding:16px;border-radius:8px;text-align:center">
              <div style="font-size:28px;font-weight:700;color:#3b82f6">${stats.total}</div>
              <div style="color:#6b7280;font-size:13px">Total Applied</div>
            </div>
            <div style="background:#fefce8;padding:16px;border-radius:8px;text-align:center">
              <div style="font-size:28px;font-weight:700;color:#eab308">${stats.interview}</div>
              <div style="color:#6b7280;font-size:13px">Interviews</div>
            </div>
            <div style="background:#f0fdf4;padding:16px;border-radius:8px;text-align:center">
              <div style="font-size:28px;font-weight:700;color:#10b981">${stats.offer}</div>
              <div style="color:#6b7280;font-size:13px">Offers</div>
            </div>
          </div>
          <p style="color:#6b7280;font-size:13px">View full dashboard: <a href="http://localhost:3000">localhost:3000</a></p>
        </div>
      `
    });
    success('Daily summary email sent!');
  } catch (e) {
    warn(`Summary email failed: ${e.message}`);
  }
}

module.exports = { init, sendApplicationAlert, sendDailySummary };
