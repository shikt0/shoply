import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// Playwright reads proxy settings during module initialization, before its config.
const exclusions = [process.env.NO_PROXY, process.env.no_proxy, '127.0.0.1', 'localhost']
  .filter(Boolean)
  .join(',');
const child = spawn(
  process.execPath,
  [
    fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url)),
    'test',
    ...process.argv.slice(2),
  ],
  { stdio: 'inherit', env: { ...process.env, NO_PROXY: exclusions, no_proxy: exclusions } },
);
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
child.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
