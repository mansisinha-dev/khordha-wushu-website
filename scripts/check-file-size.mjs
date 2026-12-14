import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const WARN_LINES = 350;
const MAX_LINES = 400;
const EXTENSIONS = new Set([".js", ".jsx", ".css"]);
const TARGET_DIRS = ["client/src", "server/src"];

function walk(dir, results = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      walk(fullPath, results);
    } else if (EXTENSIONS.has(path.extname(entry))) {
      results.push(fullPath);
    }
  }
  return results;
}

const warnings = [];
const violations = [];
let checkedCount = 0;

for (const dir of TARGET_DIRS) {
  for (const filePath of walk(dir)) {
    checkedCount += 1;
    const content = readFileSync(filePath, "utf8");
    const lineCount = content.length === 0 ? 0 : content.split(/\r?\n/).length;
    if (lineCount > MAX_LINES) {
      violations.push({ filePath, lineCount });
    } else if (lineCount > WARN_LINES) {
      warnings.push({ filePath, lineCount });
    }
  }
}

for (const w of warnings) {
  console.warn(
    `Warning: ${w.filePath} is ${w.lineCount} lines (approaching ${MAX_LINES}-line limit; split above ${WARN_LINES}).`,
  );
}

if (violations.length > 0) {
  console.error(`File size check failed (max ${MAX_LINES} lines):`);
  for (const v of violations) {
    console.error(`- ${v.filePath}: ${v.lineCount} lines`);
  }
  process.exit(1);
}

console.log(
  `Size check passed: ${checkedCount} files all <= ${MAX_LINES} lines.`,
);
