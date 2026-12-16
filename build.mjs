// Rebuild the offline browser file and the four plain data files. No downloads.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import demand from "./src/demand.js";

const file = (name) => new URL("./" + name, import.meta.url);
const read = (name) => readFileSync(file(name), "utf8");
const parts = {
  WORKSHOP_STYLE: "src/workshop.css",
  CHECKER_SOURCE: "src/demand.js",
  WORKSHOP_APP: "src/workshop.js",
};
let page = read("src/workshop.html");
for (const [key, name] of Object.entries(parts)) {
  const marker = "/* " + key + " */";
  if (page.split(marker).length !== 2)
    throw Error("Expected one " + key + " marker.");
  page = page.replace(marker, () => read(name));
}
const files = {
  "index.html": page,
  "cases/stories.json": JSON.stringify(
    demand.cases.map(({ id, story }) => ({ id, story })),
    null,
    2,
  ),
  "cases/prompt.txt": demand.prompt,
  "cases/answer-key.csv": demand.key,
  "examples/fictional.csv": demand.sample,
};
for (const dir of ["cases", "examples"])
  mkdirSync(file(dir), { recursive: true });
for (const [name, text] of Object.entries(files)) {
  const result = text.trimEnd() + "\n";
  if (process.argv.includes("--check")) {
    if (read(name) !== result)
      throw Error(name + " is stale. Run node build.mjs");
  } else writeFileSync(file(name), result);
}
