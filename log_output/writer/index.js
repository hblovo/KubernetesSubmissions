const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIR = '/usr/src/app/files';
const FILE_PATH = path.join(DIR, 'output.txt');
const randomString = crypto.randomUUID();

fs.mkdirSync(DIR, { recursive: true });

const writeStatus = () => {
  const line = `${new Date().toISOString()}: ${randomString}`;
  fs.writeFileSync(FILE_PATH, `${line}\n`, 'utf8');
  console.log(`Written -> ${line}`);
};

writeStatus();
setInterval(writeStatus, 5000);
