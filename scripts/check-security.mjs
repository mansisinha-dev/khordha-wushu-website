import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const TARGET_DIRS = ["client/src", "server/src"];
const EXTENSIONS = new Set([".js", ".jsx"]);
const FORBIDDEN_PATTERNS = [
  { name: "dangerouslySetInnerHTML", regex: /\bdangerouslySetInnerHTML\b/ },
  { name: "innerHTML assignment", regex: /\.innerHTML\s*=/ },
  { name: "eval() call", regex: /\beval\s*\(/ },
];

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

const issues = [];
let scanned = 0;

for (const dir of TARGET_DIRS) {
  for (const filePath of walk(dir)) {
    scanned += 1;
    const text = readFileSync(filePath, "utf8");
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(text)) {
        issues.push(`${filePath}: matches forbidden ${rule.name}`);
      }
    }
    const normalized = filePath.replace(/\\/g, "/");
    const isClientSrc = normalized.startsWith("client/src/");
    const isServiceOrData =
      normalized.startsWith("client/src/services/") ||
      normalized.startsWith("client/src/data/");
    if (
      isClientSrc &&
      !isServiceOrData &&
      /from\s+["'][^"']*\/data\//.test(text)
    ) {
      issues.push(
        `${filePath}: imports from data/ directly (only client/src/services/ may import data/)`,
      );
    }
  }
}

if (issues.length > 0) {
  console.error("Security hygiene check failed:");
  for (const issue of issues) {
    console.error(`- ${issue}`);
  }
  process.exit(1);
}

console.log(`Security hygiene check passed across ${scanned} files.`);
