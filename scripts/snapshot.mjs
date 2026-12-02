#!/usr/bin/env node
/**
 * Afriata (Africa Data Atlas) Time-Machine Snapshot Utility
 * Zero-dependency build-safe snapshot creator, SHA-256 verifier, and restorer.
 *
 * Commands:
 *   node scripts/snapshot.mjs create [name] [--skip-checks] [--full] [--no-tag]
 *   node scripts/snapshot.mjs list
 *   node scripts/snapshot.mjs verify [name]
 *   node scripts/snapshot.mjs restore [name] [--confirm] [--skip-checks]
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const SNAPSHOTS_DIR = path.join(ROOT, 'snapshots');
const LATEST_FILE = path.join(SNAPSHOTS_DIR, 'latest.json');
const SAFE_NAME_RE = /^[a-zA-Z0-9._-]+$/;

const EXCLUDED_TOP_LEVEL = new Set([
  '.git',
  'snapshots',
  '.aistudio',
  'node_modules',
  'dist',
  'dist-ftp',
  'coverage',
]);

const TAR_EXCLUDES = [
  '--exclude=.git',
  '--exclude=.git/*',
  '--exclude=snapshots',
  '--exclude=snapshots/*',
  '--exclude=.aistudio',
  '--exclude=.aistudio/*',
  '--exclude=node_modules',
  '--exclude=node_modules/*',
  '--exclude=dist',
  '--exclude=dist/*',
  '--exclude=dist-ftp',
  '--exclude=dist-ftp/*',
  '--exclude=coverage',
  '--exclude=coverage/*',
  '--exclude=docs/.vitepress/dist',
  '--exclude=docs/.vitepress/cache',
  '--exclude=afriata-ftp-*.zip',
  '--exclude=*.log',
  '--exclude=.env',
  '--exclude=.env.local',
  '--exclude=.env.*.local',
];

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const buf = fs.readFileSync(filePath);
  hash.update(buf);
  return hash.digest('hex');
}

function runCommand(cmd, args, opts = {}) {
  const finalArgs = cmd === 'git' ? ['-c', `safe.directory=${ROOT}`, ...args] : args;
  return execFileSync(cmd, finalArgs, {
    cwd: ROOT,
    stdio: opts.capture ? 'pipe' : 'inherit',
    encoding: opts.capture ? 'utf8' : undefined,
  });
}

function hasGitRepo() {
  return fs.existsSync(path.join(ROOT, '.git'));
}

function getGitHead() {
  if (!hasGitRepo()) return null;
  try {
    return runCommand('git', ['rev-parse', 'HEAD'], { capture: true }).trim();
  } catch {
    return null;
  }
}

function ensureGitExclude() {
  const excludeFile = path.join(ROOT, '.git', 'info', 'exclude');
  if (!fs.existsSync(excludeFile)) return;
  const content = fs.readFileSync(excludeFile, 'utf8');
  if (!/^snapshots\/?$/m.test(content)) {
    const prefix = content.endsWith('\n') || content.length === 0 ? '' : '\n';
    fs.writeFileSync(excludeFile, `${content}${prefix}snapshots/\n`, 'utf8');
  }
}

function getTimestampSlug() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}-${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;
}

function resolveSnapshotName(positionalArg) {
  if (positionalArg) {
    if (!SAFE_NAME_RE.test(positionalArg)) {
      throw new Error(`Invalid snapshot name "${positionalArg}". Allowed characters: a-z, A-Z, 0-9, ., _, -`);
    }
    return positionalArg;
  }
  if (fs.existsSync(LATEST_FILE)) {
    const latest = JSON.parse(fs.readFileSync(LATEST_FILE, 'utf8'));
    if (latest?.name) return latest.name;
  }
  throw new Error('No snapshot name provided and no snapshots/latest.json found.');
}

function readDatasetChecksums() {
  const datasetsPath = path.join(ROOT, 'research/datasets.json');
  if (!fs.existsSync(datasetsPath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(datasetsPath, 'utf8'));
    const datasets = parsed.datasets || parsed;
    if (Array.isArray(datasets)) {
      return Object.fromEntries(datasets.map((d) => [d.path || d.file || d.name, d.sha256]));
    }
    if (datasets && typeof datasets === 'object') {
      return Object.fromEntries(
        Object.entries(datasets).map(([k, v]) => [k, typeof v === 'string' ? v : v?.sha256])
      );
    }
  } catch {
    return null;
  }
  return null;
}

function runVerificationSuite(includeBuild = false) {
  console.log('\n[snapshot] Running codebase & integrity checks...');
  runCommand('npm', ['run', 'lint']);
  runCommand('npm', ['run', 'test:unit']);
  runCommand('npm', ['run', 'perf:features']);
  if (includeBuild) {
    runCommand('npm', ['run', 'build']);
    runCommand('npm', ['run', 'perf:budget']);
    runCommand('node', ['scripts/offline-audit.mjs', '--check']);
  }
}

function countArchivedFiles(tarPath) {
  const output = runCommand('tar', ['-tzf', tarPath], { capture: true });
  return output
    .split('\n')
    .filter((line) => line.trim() && !line.endsWith('/'))
    .length;
}

function shouldKeepDuringRestore(name) {
  if (EXCLUDED_TOP_LEVEL.has(name)) return true;
  if (/^\.env($|\.)/.test(name) && name !== '.env.example') return true;
  if (/^afriata-ftp-.*\.zip$/.test(name)) return true;
  return false;
}

function createSnapshot(args) {
  const positional = args.filter((a) => !a.startsWith('--'));
  const name = positional[0] || `verified-${getTimestampSlug()}`;
  if (!SAFE_NAME_RE.test(name)) {
    throw new Error(`Invalid snapshot name "${name}". Allowed characters: a-z, A-Z, 0-9, ., _, -`);
  }

  const skipChecks = args.includes('--skip-checks');
  const includeBuild = args.includes('--full');
  const skipTag = args.includes('--no-tag');

  if (!skipChecks) {
    runVerificationSuite(includeBuild);
  }

  fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });

  const tarName = `${name}.tar.gz`;
  const tarPath = path.join(SNAPSHOTS_DIR, tarName);
  const bundleName = `${name}.bundle`;
  const bundlePath = path.join(SNAPSHOTS_DIR, bundleName);
  const manifestPath = path.join(SNAPSHOTS_DIR, `${name}.manifest.json`);

  if (fs.existsSync(manifestPath)) {
    throw new Error(`Snapshot "${name}" already exists at ${manifestPath}. Choose a unique name.`);
  }

  ensureGitExclude();

  console.log(`\n[snapshot] Archiving workspace into snapshots/${tarName}...`);
  runCommand('tar', [...TAR_EXCLUDES, '-czf', tarPath, '.']);

  const tarSha256 = sha256File(tarPath);
  const tarBytes = fs.statSync(tarPath).size;
  const archivedFileCount = countArchivedFiles(tarPath);

  let gitCommit = getGitHead();
  let gitTag = null;
  let bundleSha256 = null;
  let bundleBytes = 0;

  if (hasGitRepo() && gitCommit) {
    if (!skipTag) {
      const candidateTag = `snapshot/${name}`;
      try {
        runCommand('git', [
          'tag',
          '-a',
          candidateTag,
          '-m',
          `Verified Afriata snapshot: ${name}`,
        ]);
        gitTag = candidateTag;
      } catch (err) {
        console.warn(`[snapshot] Note: could not create git tag "${candidateTag}": ${err.message}`);
      }
    }

    runCommand('git', ['bundle', 'create', bundlePath, '--all']);
    bundleSha256 = sha256File(bundlePath);
    bundleBytes = fs.statSync(bundlePath).size;
  }

  const manifest = {
    schema: 'afriata.snapshot.v1',
    name,
    createdAt: new Date().toISOString(),
    nodeVersion: process.version,
    verifiedChecks: !skipChecks,
    includedFullBuildAudit: includeBuild,
    archive: {
      file: tarName,
      bytes: tarBytes,
      sha256: tarSha256,
      fileCount: archivedFileCount,
    },
    git: gitCommit
      ? {
          commit: gitCommit,
          tag: gitTag,
          bundleFile: bundleName,
          bundleBytes,
          bundleSha256,
        }
      : null,
    trackedDatasets: readDatasetChecksums(),
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  fs.writeFileSync(LATEST_FILE, JSON.stringify({ name, createdAt: manifest.createdAt }, null, 2) + '\n', 'utf8');

  console.log(`\n✓ Snapshot "${name}" sealed successfully.`);
  console.log(`  - Archive : snapshots/${tarName} (${(tarBytes / 1048576).toFixed(2)} MB, ${archivedFileCount} files)`);
  console.log(`  - SHA-256 : ${tarSha256}`);
  if (manifest.git) {
    console.log(`  - Git     : commit ${manifest.git.commit.slice(0, 12)}${gitTag ? `, tag ${gitTag}` : ''}`);
    console.log(`  - Bundle  : snapshots/${bundleName} (${(bundleBytes / 1048576).toFixed(2)} MB)`);
  }
  console.log(`  - Verify  : npm run snapshot:verify -- ${name}`);
  console.log(`  - Restore : npm run snapshot:restore -- ${name} --confirm\n`);
}

function listSnapshots() {
  if (!fs.existsSync(SNAPSHOTS_DIR)) {
    console.log('No snapshots directory found (snapshots/).');
    return;
  }
  const manifests = fs
    .readdirSync(SNAPSHOTS_DIR)
    .filter((f) => f.endsWith('.manifest.json'))
    .sort();

  if (manifests.length === 0) {
    console.log('No snapshots recorded yet.');
    return;
  }

  const latest = fs.existsSync(LATEST_FILE)
    ? JSON.parse(fs.readFileSync(LATEST_FILE, 'utf8'))?.name
    : null;

  console.log('\nRecorded Afriata Snapshots:\n');
  for (const file of manifests) {
    const m = JSON.parse(fs.readFileSync(path.join(SNAPSHOTS_DIR, file), 'utf8'));
    const marker = m.name === latest ? ' [latest]' : '';
    const sizeMb = (m.archive.bytes / 1048576).toFixed(2);
    const gitInfo = m.git ? `git:${m.git.commit.slice(0, 8)}${m.git.tag ? ` (${m.git.tag})` : ''}` : 'no-git';
    console.log(`  • ${m.name}${marker}`);
    console.log(`    Created : ${m.createdAt} | ${m.archive.fileCount} files | ${sizeMb} MB | ${gitInfo}`);
    console.log(`    SHA-256 : ${m.archive.sha256}`);
  }
  console.log('');
}

function verifySnapshot(args) {
  const positional = args.filter((a) => !a.startsWith('--'));
  const name = resolveSnapshotName(positional[0]);
  const manifestPath = path.join(SNAPSHOTS_DIR, `${name}.manifest.json`);

  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Snapshot manifest not found: ${manifestPath}`);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const tarPath = path.join(SNAPSHOTS_DIR, manifest.archive.file);
  if (!fs.existsSync(tarPath)) {
    throw new Error(`Archive missing: ${tarPath}`);
  }

  const actualTarSha = sha256File(tarPath);
  if (actualTarSha !== manifest.archive.sha256) {
    throw new Error(
      `SHA-256 mismatch for ${manifest.archive.file}!\n  Expected: ${manifest.archive.sha256}\n  Actual  : ${actualTarSha}`
    );
  }

  runCommand('tar', ['-tzf', tarPath], { capture: true });
  console.log(`✓ Archive verified: ${manifest.archive.file} (SHA-256 ${actualTarSha.slice(0, 16)}...)`);

  if (manifest.git?.bundleFile) {
    const bundlePath = path.join(SNAPSHOTS_DIR, manifest.git.bundleFile);
    if (!fs.existsSync(bundlePath)) {
      throw new Error(`Git bundle missing: ${bundlePath}`);
    }
    const actualBundleSha = sha256File(bundlePath);
    if (actualBundleSha !== manifest.git.bundleSha256) {
      throw new Error(
        `SHA-256 mismatch for ${manifest.git.bundleFile}!\n  Expected: ${manifest.git.bundleSha256}\n  Actual  : ${actualBundleSha}`
      );
    }
    if (hasGitRepo()) {
      runCommand('git', ['bundle', 'verify', bundlePath], { capture: true });
    }
    console.log(`✓ Git bundle verified: ${manifest.git.bundleFile} (SHA-256 ${actualBundleSha.slice(0, 16)}...)`);
  }

  return manifest;
}

function restoreSnapshot(args) {
  const confirmed = args.includes('--confirm');
  const skipChecks = args.includes('--skip-checks');
  const manifest = verifySnapshot(args);
  const tarPath = path.join(SNAPSHOTS_DIR, manifest.archive.file);

  if (!confirmed) {
    console.log(`\n[dry-run] Snapshot "${manifest.name}" passed integrity checks.`);
    console.log(`This command will restore ${manifest.archive.fileCount} files from ${manifest.createdAt}`);
    console.log(`while preserving node_modules/, .git/, snapshots/, .aistudio/, and local .env files.`);
    console.log(`\nTo execute restoration:\n  npm run snapshot:restore -- ${manifest.name} --confirm\n`);
    return;
  }

  console.log(`\n[snapshot] Cleaning tracked workspace entries prior to restoring "${manifest.name}"...`);
  for (const entry of fs.readdirSync(ROOT)) {
    if (shouldKeepDuringRestore(entry)) continue;
    fs.rmSync(path.join(ROOT, entry), { recursive: true, force: true });
  }

  console.log(`[snapshot] Extracting snapshots/${manifest.archive.file}...`);
  runCommand('tar', ['-xzf', tarPath, '-C', ROOT]);

  if (!skipChecks) {
    runVerificationSuite(false);
  }

  console.log(`\n✓ Workspace restored cleanly to snapshot "${manifest.name}".`);
  console.log(`  Note: If package-lock.json/bun.lock differed from future edits, run "npm ci" to resync dependencies.\n`);
}

function main() {
  const [, , command = 'list', ...rest] = process.argv;
  try {
    switch (command) {
      case 'create':
        createSnapshot(rest);
        break;
      case 'list':
        listSnapshots();
        break;
      case 'verify':
        verifySnapshot(rest);
        break;
      case 'restore':
        restoreSnapshot(rest);
        break;
      default:
        console.error(`Unknown snapshot command "${command}". Use: create | list | verify | restore`);
        process.exit(1);
    }
  } catch (err) {
    console.error(`\n[snapshot] ERROR: ${err.message}`);
    process.exit(1);
  }
}

main();
