import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRETTIER_EXTS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.md',
]);
const ESLINT_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const TYPECHECK_EXTS = new Set(['.ts', '.tsx']);
const IGNORED_DIRS = new Set([
  'node_modules',
  '.expo',
  '.git',
  'dist',
  'web-build',
  'ios',
  'android',
  '.agents',
]);

function readStdin() {
  return fs.readFileSync(0, 'utf8');
}

function respond(payload = {}) {
  process.stdout.write(JSON.stringify(payload));
}

function main() {
  let input;
  try {
    const raw = readStdin();
    if (!raw.trim()) {
      respond({});
      return;
    }
    input = JSON.parse(raw);
  } catch {
    respond({});
    return;
  }

  if (input?.error) {
    respond({});
    return;
  }

  const args = input?.toolCall?.args ?? {};
  const rawPath = args.Path ?? args.TargetFile ?? args.path ?? args.file_path;
  if (typeof rawPath !== 'string' || !rawPath.trim()) {
    respond({});
    return;
  }

  const projectRoot = path.resolve(
    input?.cwd || input?.workspacePaths?.[0] || path.resolve(__dirname, '../..')
  );
  const resolvedPath = path.isAbsolute(rawPath)
    ? path.resolve(rawPath)
    : path.resolve(projectRoot, rawPath);

  const relPath = path.relative(projectRoot, resolvedPath);
  if (!relPath || relPath.startsWith('..') || path.isAbsolute(relPath)) {
    respond({});
    return;
  }

  const parts = relPath.split(path.sep);
  if (parts.some((part) => IGNORED_DIRS.has(part))) {
    respond({});
    return;
  }

  if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
    respond({});
    return;
  }

  const ext = path.extname(resolvedPath).toLowerCase();

  if (PRETTIER_EXTS.has(ext)) {
    const prettierBin = path.join(projectRoot, 'node_modules', '.bin', 'prettier');
    if (fs.existsSync(prettierBin)) {
      try {
        execFileSync(prettierBin, ['--write', resolvedPath], {
          cwd: projectRoot,
          stdio: 'pipe',
          encoding: 'utf8',
        });
      } catch {
        // Ignore formatting failures and continue to ESLint if applicable.
      }
    }
  }

  const issues = [];

  if (ESLINT_EXTS.has(ext)) {
    const eslintBin = path.join(projectRoot, 'node_modules', '.bin', 'eslint');
    if (fs.existsSync(eslintBin)) {
      try {
        execFileSync(eslintBin, ['--fix', resolvedPath], {
          cwd: projectRoot,
          stdio: 'pipe',
          encoding: 'utf8',
        });
      } catch (err) {
        const stdout = typeof err?.stdout === 'string' ? err.stdout : '';
        const stderr = typeof err?.stderr === 'string' ? err.stderr : '';
        const combinedOutput = [stdout, stderr].filter(Boolean).join('\n').trim();
        issues.push(`ESLint reported issues in ${relPath}:\n${combinedOutput}`);
      }
    }
  }

  if (TYPECHECK_EXTS.has(ext) || path.basename(resolvedPath) === 'tsconfig.json') {
    const tscBin = path.join(projectRoot, 'node_modules', '.bin', 'tsc');
    if (fs.existsSync(tscBin)) {
      try {
        execFileSync(tscBin, ['--noEmit', '--pretty', 'false'], {
          cwd: projectRoot,
          stdio: 'pipe',
          encoding: 'utf8',
        });
      } catch (err) {
        const stdout = typeof err?.stdout === 'string' ? err.stdout : '';
        const stderr = typeof err?.stderr === 'string' ? err.stderr : '';
        const combinedOutput = [stdout, stderr].filter(Boolean).join('\n').trim();
        issues.push(`TypeScript reported issues:\n${combinedOutput}`);
      }
    }
  }

  if (issues.length > 0) {
    respond({
      overwriteResult: `File saved and auto-formatted, but checks reported issues:\n\n${issues.join('\n\n')}`,
    });
    return;
  }

  respond({});
}

try {
  main();
} catch {
  respond({});
}
process.exit(0);
