const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');

test('inherited npm publishing job is restricted to the upstream repository', () => {
  const workflow = readFileSync(join(__dirname, '../.github/workflows/npm-publish.yml'), 'utf8');
  const jobs = workflow.split(/^  ([a-zA-Z][a-zA-Z0-9_-]*):[ \t]*$/m);
  const publish = jobs.indexOf('publish');
  assert.ok(publish > 0, 'publish job must exist');
  assert.match(jobs[publish + 1], /^    if: github\.repository == 'mm7894215\/TokenTracker'$/m);
  assert.match(jobs[publish + 1], /run: npm publish/);
  for (let i = 1; i < jobs.length; i += 2) {
    if (jobs[i] === 'publish') continue;
    assert.doesNotMatch(jobs[i + 1], /run: npm publish|HOMEBREW_DISPATCH_TOKEN/);
  }
});

test('desktop release cannot dispatch to the inherited Homebrew tap from a fork', () => {
  const workflow = readFileSync(join(__dirname, '../.github/workflows/release-dmg.yml'), 'utf8');
  const steps = workflow.split(/^      - /m);
  const upstreamDispatch = steps.filter(step => step.includes('https://api.github.com/repos/mm7894215/homebrew-tokentracker/dispatches'));
  assert.equal(upstreamDispatch.length, 1);
  assert.match(upstreamDispatch[0], /^name: Dispatch homebrew tap update$/m);
  assert.match(upstreamDispatch[0], /^        if: github\.repository == 'mm7894215\/TokenTracker'$/m);
  for (const step of steps) {
    if (step === upstreamDispatch[0]) continue;
    assert.doesNotMatch(step, /HOMEBREW_DISPATCH_TOKEN/);
  }
});
