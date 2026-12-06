import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

test('push commitlint checks new, force-pushed, and ordinary commit ranges', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'britepulse-commitlint-'));
  const script = resolve('scripts/commitlint-push.sh');
  try {
    // The test invokes Git in its isolated temporary repository.
    // eslint-disable-next-line sonarjs/no-os-command-from-path
    const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8' }).trim();
    git('init', '-q');
    git('config', 'user.name', 'Test');
    git('config', 'user.email', 'test@example.test');
    git('commit', '-q', '--allow-empty', '-m', 'chore: base');
    const base = git('rev-parse', 'HEAD');
    git('update-ref', 'refs/remotes/origin/main', base);
    git('commit', '-q', '--allow-empty', '-m', 'feat: candidate');
    const head = git('rev-parse', 'HEAD');
    const bin = join(directory, 'bin');
    const output = join(directory, 'arguments');
    await mkdir(bin);
    await writeFile(join(bin, 'pnpm'), '#!/bin/sh\nprintf "%s\\n" "$@" > "$ARGUMENTS_FILE"\n', {
      mode: 0o755,
    });
    const run = async (before, current = head) => {
      // The temporary PATH supplies a pnpm stub that records the arguments.
      // eslint-disable-next-line sonarjs/no-os-command-from-path
      execFileSync('bash', [script], {
        cwd: directory,
        env: {
          ...process.env,
          PATH: `${bin}${delimiter}${process.env.PATH}`,
          BEFORE_SHA: before,
          GITHUB_SHA: current,
          DEFAULT_BRANCH: 'main',
          ARGUMENTS_FILE: output,
        },
      });

      return (await readFile(output, 'utf8')).trim().split('\n');
    };
    const range = ['exec', 'commitlint', '--from', base, '--to', head, '--verbose'];
    assert.deepEqual(await run(base), range);
    assert.deepEqual(await run('0'.repeat(40)), range);
    assert.deepEqual(await run('f'.repeat(40)), range);
    assert.deepEqual(await run(base, base), ['exec', 'commitlint', '--last', '--verbose']);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
