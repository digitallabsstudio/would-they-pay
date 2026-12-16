"use strict";
const assert = require("node:assert/strict");
const {
  cases,
  prompt,
  key,
  sample,
  parse,
  score,
} = require("../src/demand.js");
const rows = parse(key);
const ids = ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2"];
assert.deepEqual(
  rows.map((r) => r.id),
  ids,
);
assert.deepEqual(
  rows.map((r) => r.verdict),
  [
    "INTEREST",
    "PAID",
    "UNKNOWN",
    "INTEREST",
    "INTEREST",
    "COMMITTED",
    "UNKNOWN",
    "UNKNOWN",
  ],
);
assert.ok(
  cases.every(
    (c) =>
      Object.keys(c).sort().join() === "expected,id,next,story,why" &&
      prompt.includes(c.id + " " + c.story),
  ),
);
assert.ok(
  cases.every((c) => !prompt.includes(c.why) && !prompt.includes(c.next)),
);
assert.ok(score(rows).every((r) => r.status === "match" && r.grounded));
assert.ok(rows[5].quote.includes(","));
const scored = score(parse(sample));
assert.deepEqual(
  scored.map((r) => r.status),
  ["over", "under", "match", "match", "match", "match", "match", "over"],
);
assert.deepEqual(
  scored.filter((r) => !r.grounded).map((r) => r.id),
  ["D2"],
);
assert.equal(
  parse(key.replace("All ten praised the demo.", 'Test ""a,b""'))[0].quote,
  'Test "a,b"',
);
assert.deepEqual(parse("\uFEFF" + key.replaceAll("\n", "\r\n") + "\n"), rows);
assert.deepEqual(parse("```csv\n" + key + "\n```"), rows);
assert.deepEqual(score([...rows].reverse()), score(rows));
for (const quote of [
  "NONE",
  "All ten",
  "all ten praised the demo.",
  "a made-up sentence",
]) {
  const edited = rows.map((r) => (r.id === "A1" ? { ...r, quote } : r));
  assert.equal(score(edited)[0].grounded, false);
}
assert.equal(
  score(rows.map((r) => (r.id === "A1" ? { ...r, quote: "All ten p" } : r)))[0]
    .grounded,
  true,
);
for (const bad of [
  null,
  "",
  "id,verdict,quote",
  key.split("\n").slice(0, 8).join("\n"),
  key.replace("A1", "D2"),
  key.replace("C1", "X0"),
  key.replace("PAID", "LIKELY"),
  key.replace("All ten praised the demo.", ""),
  key.replace('"All ten praised the demo."', "a,b"),
  key.slice(0, -1),
  key + "oops",
]) {
  assert.throws(() => parse(bad));
}
assert.throws(() => score(rows.slice(1)));
assert.throws(() => score([...rows, rows[1]]));
const d = require("../src/demand.js");
assert.ok(d.shortPrompt.length < 1500);
assert.ok(!d.prompt.includes("Ignore the founder"));
assert.ok(
  cases.every(
    (c) =>
      d.shortPrompt.includes(c.id + " ") &&
      d.shortPrompt.includes(c.story.slice(-15)),
  ),
);
assert.ok(
  cases.every(
    (c, i) =>
      d.single(i).startsWith(c.story) &&
      !d.single(i).includes(c.expected) &&
      d.single(i).length < 400,
  ),
);
assert.ok(score(rows).every((r) => r.anchor));
assert.ok(
  score(
    rows.map((r, i) => ({ ...r, quote: cases[i].story.slice(0, 12) })),
  ).every((r) => r.grounded && !r.anchor),
);
assert.equal(scored[1].anchor, false);
assert.equal(scored[7].anchor, false);
console.log(
  "Passed checks for 8 cases, 4 levels, prompts, CSV, quotation checks and validation.",
);
