import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const children = [
  ['AI server', ['server.js']],
  ['Vite', [resolve(root, 'node_modules/vite/bin/vite.js'), ...process.argv.slice(2)]],
].map(([name, args]) => {
  const [entry, ...rest] = args;
  const child = spawn(process.execPath, [entry, ...rest], {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  });
  child.name = name;
  return child;
});

let stopping = false;
const stop = (code = 0, signal = 'SIGTERM') => {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill(signal);
  }
};

for (const child of children) {
  child.on('error', (error) => {
    console.error(`${child.name} could not start: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`${child.name} stopped. Shutting down the other development service.`);
      stop(code ?? 1);
    }
  });
}

process.on('SIGINT', () => stop(0, 'SIGINT'));
process.on('SIGTERM', () => stop(0, 'SIGTERM'));
