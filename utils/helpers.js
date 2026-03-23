const { log, warn } = require('./logger');

async function safeFill(page, selector, value) {
  if (!value) return;
  try {
    await page.waitForSelector(selector, { timeout: 6000 });
    await page.fill(selector, String(value));
    log(`Filled: ${selector}`);
  } catch (e) {
    warn(`Skip fill ${selector}: ${e.message.split('\n')[0]}`);
  }
}

async function safeClick(page, selector) {
  try {
    await page.waitForSelector(selector, { timeout: 6000 });
    await page.click(selector);
    log(`Clicked: ${selector}`);
  } catch (e) {
    warn(`Skip click ${selector}: ${e.message.split('\n')[0]}`);
  }
}

async function safeUpload(page, selector, filePath) {
  try {
    const fs = require('fs');
    if (!fs.existsSync(filePath)) { warn(`File not found: ${filePath}`); return; }
    await page.waitForSelector(selector, { timeout: 6000 });
    await page.setInputFiles(selector, filePath);
    log(`Uploaded: ${filePath}`);
  } catch (e) {
    warn(`Skip upload ${selector}: ${e.message.split('\n')[0]}`);
  }
}

async function safeSelect(page, selector, value) {
  try {
    await page.waitForSelector(selector, { timeout: 6000 });
    await page.selectOption(selector, value);
    log(`Selected: ${value}`);
  } catch (e) {
    warn(`Skip select ${selector}: ${e.message.split('\n')[0]}`);
  }
}

async function withRetry(fn, retries = 3, label = 'action') {
  for (let i = 1; i <= retries; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i === retries) throw e;
      warn(`Retry ${i}/${retries} for ${label}: ${e.message.split('\n')[0]}`);
      await new Promise(r => setTimeout(r, 2000 * i));
    }
  }
}

module.exports = { safeFill, safeClick, safeUpload, safeSelect, withRetry };
