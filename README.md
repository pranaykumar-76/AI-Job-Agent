# AI Job Application Agent

## Overview
The AI Job Application Agent is an automation system designed to streamline the job application process across multiple job portals. It combines browser automation and AI-based optimization to automatically fill forms, navigate workflows, and submit applications efficiently.

---

## Key Features
- Automated job application across multiple platforms
- Chrome Extension (Manifest V3) for browser-based interaction
- Playwright-based automation for handling dynamic web pages
- AI-powered resume and content optimization using LLM APIs
- Multi-step form handling and navigation
- Automatic resume upload and field detection
- Logging and tracking of application status
- Retry mechanisms for failed submissions
- Screenshot-based verification for reliability

---

## Tech Stack

### Backend / Automation
- Node.js
- Playwright

### Frontend / Extension
- JavaScript
- Chrome Extension (Manifest V3)

### AI Integration
- OpenAI API (LLM-based content optimization)

---

## Project Architecture
The system consists of two main components:

1. Chrome Extension  
   Handles browser interaction, detects job forms, and injects automation scripts.

2. Automation Engine  
   Uses Playwright to navigate job portals, fill forms, and submit applications.

3. AI Module  
   Enhances resume content and answers application questions dynamically.

---

## Project Structure
AI-Job-Agent/
│
├── extension/ # Chrome extension files
├── automation/ # Playwright scripts
├── backend/ # Node.js services
├── utils/ # Helper functions
├── logs/ # Application logs
├── screenshots/ # Verification screenshots
└── README.md


---

## Installation and Setup

### 1. Clone Repository

git clone https://github.com/pranaykumar-76/AI-Job-Agent.git

cd AI-Job-Agent


---

### 2. Install Dependencies

npm install


---

### 3. Configure Environment Variables
Create a `.env` file and add:

OPENAI_API_KEY=your_api_key_here


---

### 4. Run Automation

node index.js


---

### 5. Load Chrome Extension
- Open Chrome
- Go to `chrome://extensions/`
- Enable Developer Mode
- Click "Load unpacked"
- Select the `extension/` folder

---

## Usage
- Launch the automation script
- Open a job portal
- The extension detects job forms and starts auto-filling
- Applications are submitted automatically
- Logs and screenshots are saved for verification

---

## Use Cases
- Automating repetitive job applications
- Increasing efficiency in job search
- Reducing manual effort in form filling
- Improving resume quality using AI

---

## Challenges Addressed
- Handling dynamic DOM elements
- Managing multi-step application workflows
- Integrating AI with automation pipelines
- Ensuring reliability with retry mechanisms

---

## Future Enhancements
- Support for more job platforms
- Dashboard for tracking applications
- Integration with LinkedIn and other APIs
- Advanced AI-based personalization

---

## Author
Pranay Kumar  
Email: pranaygundappagari@gmail.com  

---

## Note
This project demonstrates the integration of automation, AI, and full-stack development to solve real-world productivity challenges in job applications.