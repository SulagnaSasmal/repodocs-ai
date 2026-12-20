import { existsSync } from "node:fs";
import path from "node:path";

// Windows' system32/bash.exe launches WSL, which cannot run Windows Node
// paths. Use Git Bash for the Linux CI snippets when testing on Windows.
export function bashCommand() {
  if (process.env.REPODOCS_TEST_BASH) return process.env.REPODOCS_TEST_BASH;
  if (process.platform !== "win32") return "bash";
  for (const root of [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Programs")].filter(Boolean)) {
    const candidate = path.join(root, "Git", "bin", "bash.exe");
    if (existsSync(candidate)) return candidate;
  }
  throw new Error("The workflow tests need Git Bash. Install Git for Windows or set REPODOCS_TEST_BASH to bash.exe.");
}

export const bashPath = (value) => value.replaceAll("\\", "/");
