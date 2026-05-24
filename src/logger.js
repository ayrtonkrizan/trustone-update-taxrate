import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, '..', 'logs');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

function getLogFileName() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `log_${year}${month}${day}.txt`;
}

function formatTimestamp() {
  const now = new Date();
  return now.toISOString().replace('T', ' ').substring(0, 19);
}

function writeLog(level, message) {
  const timestamp = formatTimestamp();
  const logMessage = `[${timestamp}] [${level}] ${message}\n`;
  const logFile = path.join(logsDir, getLogFileName());
  
  fs.appendFileSync(logFile, logMessage, 'utf8');
  console.log(logMessage.trim());
}

export const logger = {
  info: (message) => writeLog('INFO', message),
  error: (message) => writeLog('ERROR', message),
  warn: (message) => writeLog('WARN', message),
  success: (message) => writeLog('SUCCESS', message)
};
