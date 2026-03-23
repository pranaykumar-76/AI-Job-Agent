const path = require('path');
const { safeFill, safeClick, safeUpload, safeSelect } = require('../utils/helpers');
const { warn } = require('../utils/logger');

async function fillDemoQA(page, user) {
  await safeFill(page, '#firstName', user.firstName);
  await safeFill(page, '#lastName', user.lastName);
  await safeFill(page, '#userEmail', user.email);
  await page.click('label[for="gender-radio-1"]').catch(() => {});
  await safeFill(page, '#userNumber', user.phone);
  await safeFill(page, '#currentAddress', user.address);
  await page.click('label[for="hobbies-checkbox-1"]').catch(() => {});
  const resume = path.resolve(user.resumePath);
  await safeUpload(page, '#uploadPicture', resume);
}

async function fillGreenhouse(page, user, coverLetter) {
  await safeFill(page, '#first_name', user.firstName);
  await safeFill(page, '#last_name', user.lastName);
  await safeFill(page, '#email', user.email);
  await safeFill(page, '#phone', user.phone);
  await safeFill(page, 'input[name="job_application[location]"]', user.address);
  if (coverLetter) await safeFill(page, '#cover_letter', coverLetter);
  await safeUpload(page, 'input[type="file"]', path.resolve(user.resumePath));
}

async function fillLever(page, user, coverLetter) {
  await safeFill(page, 'input[name="name"]', `${user.firstName} ${user.lastName}`);
  await safeFill(page, 'input[name="email"]', user.email);
  await safeFill(page, 'input[name="phone"]', user.phone);
  await safeFill(page, 'input[name="org"]', 'Available immediately');
  if (coverLetter) await safeFill(page, 'textarea[name="comments"]', coverLetter);
  await safeUpload(page, 'input[type="file"]', path.resolve(user.resumePath));
  if (user.linkedin) await safeFill(page, 'input[name="urls[LinkedIn]"]', user.linkedin);
  if (user.github)   await safeFill(page, 'input[name="urls[GitHub]"]', user.github);
}

async function fillWorkday(page, user) {
  await safeFill(page, '[data-automation-id="legalNameSection_firstName"]', user.firstName);
  await safeFill(page, '[data-automation-id="legalNameSection_lastName"]', user.lastName);
  await safeFill(page, '[data-automation-id="email"]', user.email);
  await safeFill(page, '[data-automation-id="phone-number"]', user.phone);
  await safeUpload(page, '[data-automation-id="file-upload-input-ref"]', path.resolve(user.resumePath));
}

async function fillInternshala(page, user, coverLetter) {
  await safeFill(page, 'input[name="name"]', `${user.firstName} ${user.lastName}`);
  await safeFill(page, 'input[name="email"]', user.email);
  await safeFill(page, 'input[name="mobile"]', user.phone);
  if (coverLetter) await safeFill(page, 'textarea[name="cover_letter"]', coverLetter);
  await safeUpload(page, 'input[type="file"]', path.resolve(user.resumePath));
}

async function fillNaukri(page, user) {
  await safeFill(page, '#name', `${user.firstName} ${user.lastName}`);
  await safeFill(page, '#email', user.email);
  await safeFill(page, '#mobile', user.phone);
  await safeUpload(page, 'input[type="file"]', path.resolve(user.resumePath));
}

async function fillGeneric(page, user, coverLetter) {
  const nameSelectors = ['input[name="name"]','input[name="fullname"]','input[name="full_name"]','#name','#fullName'];
  const emailSelectors = ['input[name="email"]','input[type="email"]','#email'];
  const phoneSelectors = ['input[name="phone"]','input[name="mobile"]','input[type="tel"]','#phone'];

  for (const s of nameSelectors) {
    try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, `${user.firstName} ${user.lastName}`); break; } catch {}
  }
  for (const s of emailSelectors) {
    try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, user.email); break; } catch {}
  }
  for (const s of phoneSelectors) {
    try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, user.phone); break; } catch {}
  }

  const firstNameSelectors = ['input[name="first_name"]','input[name="firstName"]','#firstName','#first_name'];
  const lastNameSelectors  = ['input[name="last_name"]','input[name="lastName"]','#lastName','#last_name'];
  for (const s of firstNameSelectors) {
    try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, user.firstName); break; } catch {}
  }
  for (const s of lastNameSelectors) {
    try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, user.lastName); break; } catch {}
  }

  if (coverLetter) {
    const clSelectors = ['textarea[name="cover_letter"]','textarea[name="coverLetter"]','#cover_letter','#coverLetter'];
    for (const s of clSelectors) {
      try { await page.waitForSelector(s, { timeout: 2000 }); await page.fill(s, coverLetter); break; } catch {}
    }
  }

  try {
    await page.waitForSelector('input[type="file"]', { timeout: 3000 });
    await page.setInputFiles('input[type="file"]', path.resolve(user.resumePath));
  } catch {}

  warn('Used generic filler — check if all fields were filled correctly');
}

async function fillForm(page, site, user, coverLetter) {
  switch (site) {
    case 'demoqa':      return await fillDemoQA(page, user);
    case 'greenhouse':  return await fillGreenhouse(page, user, coverLetter);
    case 'lever':       return await fillLever(page, user, coverLetter);
    case 'workday':     return await fillWorkday(page, user);
    case 'internshala': return await fillInternshala(page, user, coverLetter);
    case 'naukri':      return await fillNaukri(page, user);
    default:            return await fillGeneric(page, user, coverLetter);
  }
}

module.exports = { fillForm };
