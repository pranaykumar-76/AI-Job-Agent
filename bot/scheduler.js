const cron = require('node-cron');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { log, success, info, warn } = require('../utils/logger');

const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/config.json')));

console.log('\n' + '═'.repeat(50));
console.log('  ⏰  AI Job Agent — Scheduler');
console.log('═'.repeat(50) + '\n');

if (!config.scheduler.enabled) {
  warn('Scheduler is disabled in config.json');
  warn('Set "scheduler.enabled": true to activate');
  warn(`Current cron time: "${config.scheduler.cronTime}" (${config.scheduler.timezone})`);
  console.log('\nTo enable, edit data/config.json:');
  console.log('  "scheduler": { "enabled": true, "cronTime": "0 9 * * *" }\n');
  console.log('Cron examples:');
  console.log('  "0 9 * * *"   = Every day at 9:00 AM');
  console.log('  "0 9,18 * * *" = Every day at 9 AM and 6 PM');
  console.log('  "0 9 * * 1-5" = Weekdays only at 9 AM\n');
  process.exit(0);
}

info(`Scheduler active!`);
info(`Will run: ${config.scheduler.cronTime} (${config.scheduler.timezone})`);
info('Bot will auto-apply at the scheduled time. Keep this terminal open.\n');

cron.schedule(config.scheduler.cronTime, () => {
  log('Scheduled run starting...');
  try {
    execSync('node ' + path.join(__dirname, 'bot.js'), {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..')
    });
    success('Scheduled run complete!');
  } catch (e) {
    console.error('Scheduled run failed:', e.message);
  }
}, { timezone: config.scheduler.timezone || 'Asia/Kolkata' });

// Also run immediately if flag passed
if (process.argv.includes('--now')) {
  log('Running immediately (--now flag)...');
  require('./bot');
}
