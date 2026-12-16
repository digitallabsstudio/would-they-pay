"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { cases, prompt, key, sample } = require("../src/demand.js");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const check = (file) =>
  spawnSync(process.execPath, ["check.mjs", file], {
    cwd: root,
    encoding: "utf8",
  });

test("eight prompts are separate from the reference answers", () => {
  const clean = JSON.parse(read("cases/stories.json"));
  assert.deepEqual(
    clean,
    cases.map(({ id, story }) => ({ id, story })),
  );
  assert.equal(read("cases/prompt.txt").trimEnd(), prompt);
  assert.equal(read("cases/answer-key.csv").trimEnd(), key);
  assert.equal(read("examples/fictional.csv").trimEnd(), sample);
});

test("the self-contained workshop uses the tested code and no network resources", () => {
  const page = read("index.html");
  assert.ok(page.includes(read("src/demand.js").trimEnd()));
  assert.ok(page.includes("connect-src 'none'"));
  assert.ok(page.includes("form-action 'none'"));
  assert.doesNotMatch(
    page,
    /<script[^>]+\bsrc=|<iframe|<img|<link|@import|\bfetch\(|\bXMLHttpRequest\b|\blocalStorage\b|\bsendBeacon\b/i,
  );
  assert.ok(page.includes('id="practice"'));
});

test("example shows overstatement, understatement and two distinct quote warnings", () => {
  const run = check("examples/fictional.csv");
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /5 of 8 verdicts match/);
  assert.match(run.stdout, /2 quote flags/);
  assert.match(run.stdout, /A1.+over.+key phrase/);
  assert.match(run.stdout, /A2.+under.+check relevance/);
  assert.match(run.stdout, /D2.+over.+missing or inexact/);
});

test("the reference file yields all eight matches", () => {
  const run = check("cases/answer-key.csv");
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /8 of 8 verdicts match/);
  assert.match(run.stdout, /0 quote flags/);
});

test("invalid inputs do not produce a score", () => {
  for (const file of ["cases/prompt.txt", "absent.csv"]) {
    const run = check(file);
    assert.equal(run.status, 1);
    assert.doesNotMatch(run.stdout, /verdicts match/);
    assert.match(run.stderr, /Cannot check/);
  }
});
