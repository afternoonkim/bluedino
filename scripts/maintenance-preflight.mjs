// BlueDino: run from a persistent private checkout before a maintenance job.
// Usage: node scripts/maintenance-preflight.mjs
// This only inspects and fetches; it never changes branches, files, or GitHub.
// Stage maintenance changes on ops/maintenance-staging only. Run content
// checks, lint, and production build before a normal non-force push to staging.
// Open or merge a PR to main only in a separate authorized release.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const staging = 'ops/maintenance-staging';
function assert(ok, message) { if (!ok) throw new Error(message); }
function cmd(command, args) {
  const r = spawnSync(command, args, {
    encoding: 'utf8',
    timeout: 60_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  if (r.error || r.status !== 0) {
    const detail = String(r.error?.code ?? r.stderr ?? '').trim();
    const kind = /resolve host|ENOTFOUND|EAI_AGAIN/i.test(detail) ? 'network-dns'
      : /authentication|permission denied|username|access denied|repository not found/i.test(detail) ? 'github-access'
      : r.error?.code === 'ETIMEDOUT' ? 'network-timeout' : 'command-failed';
    // Do not return remote URLs or Git credential details in user logs.
    throw new Error(command + ' ' + args[0] + ': ' + kind);
  }
  return r.stdout.trim();
}
try {
  assert(Number(process.versions.node.split('.')[0]) >= 20, 'Node.js 20 or newer is required');
  const npm = cmd(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['--version']);
  assert(existsSync('package-lock.json') && existsSync('scripts/check-content-quality.mjs'), 'Run from the BlueDino checkout root');
  const url = cmd('git', ['remote', 'get-url', 'origin']);
  assert(/^(?:https:\/\/github\.com\/|git@github\.com:)afternoonkim\/bluedino(?:\.git)?\/?$/.test(url), 'Unexpected GitHub origin');
  assert(cmd('git', ['branch', '--show-current']) === staging, 'Switch to the maintenance staging branch; do not edit main');
  assert(!cmd('git', ['status', '--porcelain']), 'Existing local changes: preserve and resume them; do not overwrite');
  cmd('git', ['fetch', '--no-tags', 'origin', 'refs/heads/main:refs/remotes/origin/main', 'refs/heads/' + staging + ':refs/remotes/origin/' + staging]);
  const production = cmd('git', ['rev-parse', 'refs/remotes/origin/main']);
  const remoteStaging = cmd('git', ['rev-parse', 'refs/remotes/origin/' + staging]);
  const local = cmd('git', ['rev-parse', 'HEAD']);
  assert(local === remoteStaging, 'Local and remote staging differ: reconcile before starting a new run');
  cmd('git', ['merge-base', '--is-ancestor', production, remoteStaging]);
  process.stdout.write(JSON.stringify({ status: 'ready', production, base: local, staging, npm }) + '\n');
} catch (error) {
  process.stderr.write(error.message + '\n');
  process.exitCode = 1;
}
