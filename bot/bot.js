const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const { log, success, error, warn, info } = require('../utils/logger');
const { withRetry } = require('../utils/helpers');
const { saveApplication, getStats } = require('../utils/tracker');
const { fillForm } = require('./fillers');
const { generateCoverLetter, getMatchScore } = require('../utils/ai');
const { init: initMailer, sendApplicationAlert, sendDailySummary } = require('../utils/mailer');

// ─── Load config & data ─────────────────────────────────────────────
const user   = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/userData.json')));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/config.json')));
const JOBS   = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/jobs.json')));

const screenshotsDir = path.join(__dirname, '../screenshots');
if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir, { recursive: true });

initMailer(config);

// ─── Apply to single job ────────────────────────────────────────────
async function applyToJob(browser, job) {
  const page = await browser.newPage();
  const ssName = `${job.company.replace(/\s+/g, '_')}-${Date.now()}.png`;
  const ssPath = path.join(screenshotsDir, ssName);

  try {
    // Step 1: Match score check
    let matchScore = null;
    if (config.ai.enabled && job.description) {
      matchScore = await getMatchScore(job.description, user, config);
      if (matchScore !== null) {
        info(`Match score for ${job.company}: ${matchScore}%`);
        if (matchScore < (user.minMatchScore || 60)) {
          warn(`Skipping ${job.company} — match score ${matchScore}% is below minimum ${user.minMatchScore}%`);
          return;
        }
      }
    }

    // Step 2: AI cover letter
    let coverLetter = user.coverLetter;
    if (config.ai.enabled && job.description) {
      coverLetter = await generateCoverLetter(job.description, user, config);
    }

    // Step 3: Open page with retry
    await withRetry(async () => {
      log(`Opening: ${job.url}`);
      await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1500);
    }, config.bot.retries, `load ${job.company}`);

    // Step 4: Fill form with retry
    await withRetry(async () => {
      log(`Filling form: ${job.company} — ${job.role}`);
      await fillForm(page, job.site || 'generic', user, coverLetter);
    }, config.bot.retries, `fill ${job.company}`);

    await page.waitForTimeout(2000);

    // Step 5: Screenshot
    await page.screenshot({ path: ssPath, fullPage: true });

    // Step 6: Track
    const result = saveApplication({
      company: job.company,
      role: job.role,
      url: job.url,
      status: 'Applied',
      matchScore,
      coverLetter,
      screenshot: ssName
    });

    if (!result.saved) {
      warn(`Skipped ${job.company}: ${result.reason}`);
    } else {
      success(`Applied → ${job.company} (${job.role})`);
      await sendApplicationAlert({ ...job, matchScore }, config);
    }

  } catch (err) {
    error(`Failed: ${job.company} — ${err.message.split('\n')[0]}`);
    try { await page.screenshot({ path: path.join(screenshotsDir, `error-${Date.now()}.png`) }); } catch {}
  } finally {
    await page.close();
  }
}

// ─── Main ───────────────────────────────────────────────────────────
async function run() {
  console.log('\n' + '═'.repeat(55));
  console.log('  🤖  AI Job Application Agent  v3.0  — Full Edition');
  console.log('═'.repeat(55) + '\n');

  info(`Profile : ${user.firstName} ${user.lastName}`);
  info(`Jobs    : ${JOBS.length} in queue`);
  info(`AI      : ${config.ai.enabled ? 'ON (' + config.ai.provider + ')' : 'OFF'}`);
  info(`Email   : ${config.email.enabled ? 'ON' : 'OFF'}`);
  console.log('');

  const browser = await chromium.launch({
    headless: config.bot.headless || false,
    slowMo: config.bot.slowMo || 80
  });

  for (let i = 0; i < JOBS.length; i++) {
    const job = JOBS[i];
    console.log(`\n─── Job ${i + 1}/${JOBS.length}: ${job.company} ─────────────────`);
    await applyToJob(browser, job);
    if (i < JOBS.length - 1) {
      await new Promise(r => setTimeout(r, config.bot.delayBetweenJobs || 4000));
    }
  }

  await browser.close();

  const stats = getStats();
  console.log('\n' + '═'.repeat(55));
  success(`Done! Applied today: ${stats.today} | Total: ${stats.total}`);
  info('Run: npm run dashboard   to view results');
  console.log('═'.repeat(55) + '\n');

  await sendDailySummary(stats, config);
}

run().catch(e => { error(e.message); process.exit(1); });
