import { describe, expect, it } from "vitest";
import { schemaProblems } from "../scripts/lib/schema-check.mjs";
import { parseSpecText } from "../scripts/lib/spec-loader.mjs";

describe("v2.1.0 validation guarantees", () => {
  it("reports an unresolved schema instead of passing an unchecked example", () => {
    const spec = { openapi: "3.1.0", components: { schemas: {} } };
    const errors = schemaProblems(spec, {}, { $ref: "#/components/schemas/Missing" }, "response");
    expect(errors.join("\n")).toContain("could not be checked");
  });

  it("checks nullable references without skipping non-null values", () => {
    const spec = { openapi: "3.0.3", components: { schemas: { Count: { type: "integer", minimum: 1 } } } };
    const schema = { allOf: [{ $ref: "#/components/schemas/Count" }], nullable: true };
    expect(schemaProblems(spec, null, schema, "response")).toEqual([]);
    expect(schemaProblems(spec, 2, schema, "response")).toEqual([]);
    expect(schemaProblems(spec, -1, schema, "response").join("\n")).toContain("minimum of 1");
    expect(schemaProblems(spec, "wrong", schema, "response").length).toBeGreaterThan(0);
  });

  it("preserves an unquoted API version", () => {
    const spec = parseSpecText("openapi: 3.1.0\ninfo:\n  title: Probe\n  version: 1.10\npaths: {}\n");
    expect(spec.info.version).toBe("1.10");
  });
});
