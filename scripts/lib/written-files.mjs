// A record of the files RepoDocs AI wrote, so a later run can tell a file
// nobody touched (safe to update) from one somebody edited (not safe).
//
// The record is a small text file kept beside the output and meant to be
// committed: one "<sha256>  <path>" line per file. A file with no matching
// line counts as edited, so a missing or damaged record never costs an edit.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const HEADER = `# Written by repodocs-ai. Commit this file: it is how a later run tells the
# files you edited from the ones it can safely update.
`;

// Line endings are ignored: Git may check a file out with CRLF.
export function fingerprint(content) {
  const text = Buffer.from(content).toString("latin1").replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(text, "latin1").digest("hex");
}

async function readIfPresent(filePath) {
  try {
    return await fs.readFile(filePath);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

export async function readRecord(recordPath) {
  const record = new Map();
  for (const line of String((await readIfPresent(recordPath)) ?? "").split(/\r?\n/)) {
    const match = line.match(/^([0-9a-f]{64}) {2}(.+)$/);
    if (match) record.set(match[2], match[1]);
  }
  return record;
}

export function recordText(record) {
  const lines = [...record].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, hash]) => `${hash}  ${name}\n`);
  return HEADER + lines.join("");
}

// "new": no file there. "same": already holds this content. "untouched": as
// this tool left it. "edited": anything else.
export async function fileState(filePath, name, content, record) {
  const current = await readIfPresent(filePath);
  if (current === null) return "new";
  const hash = fingerprint(current);
  if (hash === fingerprint(content)) return "same";
  return hash === record.get(name) ? "untouched" : "edited";
}

export function listFiles(names, limit = 20) {
  const shown = names.slice(0, limit).map((name) => `- ${name}`);
  if (names.length > limit) shown.push(`- and ${names.length - limit} more`);
  return shown.join("\n");
}

export function toPosix(filePath) {
  return filePath.split(path.sep).join("/");
}
