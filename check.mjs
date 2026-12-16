import { readFileSync } from "node:fs";
import demand from "./src/demand.js";

try {
  if (process.argv.length !== 3)
    throw Error("Run node check.mjs path/to/replies.csv");
  const results = demand.score(
    demand.parse(readFileSync(process.argv[2], "utf8")),
  );
  for (const row of results) {
    const evidence = row.anchor
      ? "key phrase"
      : row.grounded
        ? "check relevance"
        : "missing or inexact";
    console.log(
      [row.id, row.verdict.padEnd(10), row.status.padEnd(6), evidence].join(
        "  ",
      ),
    );
  }
  console.log();
  console.log(
    results.filter((r) => r.status === "match").length +
      " of 8 verdicts match the reference.",
  );
  console.log(
    results.filter((r) => !r.anchor).length +
      " quote flags. Read every passage before drawing conclusions.",
  );
} catch (error) {
  console.error(
    "Cannot check this file. " +
      (error.code ? "Check the file path and permissions." : error.message),
  );
  process.exitCode = 1;
}
