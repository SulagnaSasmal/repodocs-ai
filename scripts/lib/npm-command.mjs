import { existsSync } from "node:fs";
import path from "node:path";

// Run npm's JavaScript entry point without a shell or Windows .cmd shim.
// npm supplies npm_execpath when this is called from an npm script.
export function npmCommand(args) {
  const cli = process.env.npm_execpath || path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
  if (existsSync(cli)) return [process.execPath, [cli, ...args]];
  if (process.platform !== "win32") return ["npm", args];
  throw new Error("Cannot locate npm-cli.js. Run this check with npm.cmd run check:package or npm.cmd test.");
}
