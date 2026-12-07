'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createGameServer } = require('../../server/server');

const port = Number(process.env.PENALTY_TEST_PORT || 4322);
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'penalty-heroes-test-'));
const dbPath = path.join(tempDir, 'leaderboard.db');
const app = createGameServer({
  dbPath: dbPath,
  root: path.resolve(__dirname, '..', '..'),
  rateLimit: { perWindow: 1000, perHour: 10000 }
});

let closing = false;

function cleanup() {
  if (closing) {
    return;
  }
  closing = true;
  try {
    app.server.close();
  } catch (error) {}
  try {
    fs.rmSync(tempDir, { recursive: true, force: true });
  } catch (error) {}
}

app.server.listen(port, '127.0.0.1', function () {
  console.log('penalty-heroes test server http://127.0.0.1:' + port);
});

process.on('SIGTERM', function () {
  cleanup();
  process.exit(0);
});
process.on('SIGINT', function () {
  cleanup();
  process.exit(0);
});
process.on('exit', cleanup);
