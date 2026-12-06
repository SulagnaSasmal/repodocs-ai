// Reading text files the way an editor shows them.
//
// A file checked out on Windows with core.autocrlf=true has CRLF line
// endings, and some editors save a UTF-8 byte order mark. Neither changes what
// the file says, so every check reads files through here: the mark is
// dropped and every line ending becomes "\n" before any rule looks at the
// text.
import fs from "node:fs/promises";

export function normaliseText(text) {
  return String(text).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

export async function readText(filePath) {
  return normaliseText(await fs.readFile(filePath, "utf8"));
}
