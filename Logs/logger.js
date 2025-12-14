const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname);
const LOG_FILE = path.join(LOG_DIR, 'server.log');

// Ensure log directory exists (it should, as this file is in it)
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

const log = (message, type = 'INFO') => {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${type}] ${message}\n`;

    console.error(logEntry.trim()); // Log to stderr to avoid interfering with Stdio Transport

    try {
        fs.appendFileSync(LOG_FILE, logEntry);
    } catch (err) {
        console.error("Failed to write to log file:", err);
    }
};

const info = (message) => log(message, 'INFO');
const error = (message) => log(message, 'ERROR');
const warn = (message) => log(message, 'WARN');

module.exports = { info, error, warn };
