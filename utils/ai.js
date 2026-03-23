const { warn, log } = require('./logger');

async function generateCoverLetter(jobDescription, user, config) {
  if (!config.ai.enabled || !config.ai.apiKey) {
    return user.coverLetter;
  }
  try {
    log('Generating AI cover letter...');
    const axios = require('axios');

    const prompt = `Write a short, professional cover letter (3 paragraphs, under 200 words) for this job.

Job Description:
${jobDescription}

Candidate Profile:
- Name: ${user.firstName} ${user.lastName}
- Skills: ${user.skills.join(', ')}
- Experience: ${user.experience}
- Education: ${user.education}

Write only the cover letter body. No subject line. No "Dear Hiring Manager" header. Start directly with the first paragraph. Be specific to the job description.`;

    let response;

    if (config.ai.provider === 'claude') {
      response = await axios.post('https://api.anthropic.com/v1/messages', {
        model: config.ai.model || 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'x-api-key': config.ai.apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      });
      return response.data.content[0].text.trim();
    }

    if (config.ai.provider === 'openai') {
      response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'Authorization': `Bearer ${config.ai.apiKey}`,
          'content-type': 'application/json'
        }
      });
      return response.data.choices[0].message.content.trim();
    }

  } catch (e) {
    warn(`AI cover letter failed: ${e.message}`);
    return user.coverLetter;
  }
  return user.coverLetter;
}

async function getMatchScore(jobDescription, user, config) {
  if (!config.ai.enabled || !config.ai.apiKey) {
    return null;
  }
  try {
    log('Calculating job match score...');
    const axios = require('axios');

    const prompt = `Rate how well this candidate matches this job. Reply with ONLY a number from 0 to 100.

Job Description: ${jobDescription.slice(0, 800)}

Candidate Skills: ${user.skills.join(', ')}
Experience: ${user.experience}
Education: ${user.education}

Reply with only the number. Example: 78`;

    let text = '';

    if (config.ai.provider === 'claude') {
      const res = await axios.post('https://api.anthropic.com/v1/messages', {
        model: config.ai.model || 'claude-haiku-4-5-20251001',
        max_tokens: 10,
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: {
          'x-api-key': config.ai.apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      });
      text = res.data.content[0].text.trim();
    }

    if (config.ai.provider === 'openai') {
      const res = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        max_tokens: 10,
        messages: [{ role: 'user', content: prompt }]
      }, {
        headers: { 'Authorization': `Bearer ${config.ai.apiKey}`, 'content-type': 'application/json' }
      });
      text = res.data.choices[0].message.content.trim();
    }

    const score = parseInt(text.replace(/\D/g, ''));
    return isNaN(score) ? null : Math.min(100, Math.max(0, score));

  } catch (e) {
    warn(`Match score failed: ${e.message}`);
    return null;
  }
}

module.exports = { generateCoverLetter, getMatchScore };
