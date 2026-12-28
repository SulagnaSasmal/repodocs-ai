import { expect, it } from "vitest";
import { execFile } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hideKeys } from "../scripts/lib/hide-keys.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

it("prints no API key when the server's reply is not the expected one", async () => {
  const bootstrapKey = "test-bootstrap-3f9c1b7e5a2d";
  const issuedKey = "rdai_0123456789abcdef";
  // Healthy, then a wrong status whose body carries both keys.
  const server = http.createServer((request, response) => {
    const healthy = request.url === "/health";
    response.writeHead(healthy ? 200 : 500, { "Content-Type": "application/json" });
    response.end(JSON.stringify(healthy ? { status: "ok", storage_backend: "redis" } : { api_key: issuedKey, echoed: bootstrapKey }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { code, output } = await new Promise((resolve) => {
    execFile(process.execPath, [path.join(repoRoot, "scripts", "control-plane-smoke.mjs")], {
      env: { ...process.env, REPODOCS_CONTROL_PLANE_URL: `http://127.0.0.1:${server.address().port}`, REPODOCS_CONTROL_PLANE_BOOTSTRAP_KEY: bootstrapKey }
    }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, output: `${stdout}${stderr}` }));
  });
  await new Promise((resolve) => server.close(resolve));
  expect(code).toBe(1);
  expect(output).toContain("returned 500 instead of");
  expect(output).toContain("rdai_[hidden]");
  expect(output).not.toContain(issuedKey);
  expect(output).not.toContain(bootstrapKey);
});

it("hides every key and leaves other text alone", () => {
  expect(hideKeys("a rdai_ab12 b rdai_cd34 c secret d", ["secret", ""])).toBe("a rdai_[hidden] b rdai_[hidden] c [hidden] d");
});
