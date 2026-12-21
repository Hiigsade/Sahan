import { spawn } from 'node:child_process';

const backend = spawn('node', ['server.js'], {
  stdio: 'inherit'
});

const frontend = spawn('node', ['./node_modules/vite/bin/vite.js'], {
  stdio: 'inherit'
});

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

backend.on('exit', (code) => {
  if (code && code !== 0) {
    frontend.kill();
    process.exit(code);
  }
});

frontend.on('exit', (code) => {
  backend.kill();
  process.exit(code ?? 0);
});
