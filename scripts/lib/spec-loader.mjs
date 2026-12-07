// Reading an OpenAPI spec file the same way in every command.
//
// Two things the raw parse gets wrong are put right here, once, for the
// generator and every check:
//
// - YAML reads an unquoted `version: 1.0` as the number 1 and `1.10` as 1.1.
//   info.version is a string in OpenAPI, so the text as written is restored.
// - OpenAPI 3.1 generics: a schema that binds a $dynamicAnchor (`$defs:
//   itemType: { $dynamicAnchor: itemType, $ref: Planet }`) next to a $ref to a
//   template using `$dynamicRef: '#itemType'` (Scalar Galaxy's
//   PaginatedResource). The template is written out in place with each
//   $dynamicRef replaced by what the outer schema binds, so everything after
//   this works with plain $refs. A $dynamicRef nothing binds accepts any value.
import fs from "node:fs/promises";
import * as yaml from "js-yaml";
import { normaliseText } from "./text-file.mjs";

export async function loadSpecFile(filePath) {
  return parseSpecText(await fs.readFile(filePath, "utf8"), filePath);
}

export function parseSpecText(rawText, filePath = "") {
  const raw = normaliseText(rawText);
  const spec = /\.json$/i.test(filePath) ? JSON.parse(raw) : yaml.load(raw, { schema: yaml.CORE_SCHEMA });
  if (spec && typeof spec === "object") {
    restoreVersionText(spec, raw);
    return bindDynamicRefs(spec);
  }
  return spec;
}

// info.version as written ("1.0", "1.10"), when YAML turned it into a number.
function restoreVersionText(spec, raw) {
  if (typeof spec.info?.version !== "number") return;
  const infoBlock = /^info:[ \t]*\r?\n((?:[ \t]+.*\r?\n|[ \t]*\r?\n)*)/m.exec(raw)?.[1] || "";
  const written = /^[ \t]+version:[ \t]*([^\s#'"]+)/m.exec(infoBlock)?.[1];
  spec.info.version = written && Number(written) === spec.info.version ? written : String(spec.info.version);
}

function resolveLocal(spec, ref) {
  if (typeof ref !== "string" || !ref.startsWith("#/")) return null;
  let current = spec;
  for (const part of ref.slice(2).split("/")) {
    current = current?.[part.replace(/~1/g, "/").replace(/~0/g, "~")];
  }
  return current ?? null;
}

// Whether a schema reaches a $dynamicRef, through local $refs too.
function reachesDynamicRef(spec, node, cache, stack = new Set()) {
  if (!node || typeof node !== "object") return false;
  if (cache.has(node)) return cache.get(node);
  if (stack.has(node)) return false;
  stack.add(node);
  let found = typeof node.$dynamicRef === "string";
  if (!found && typeof node.$ref === "string") found = reachesDynamicRef(spec, resolveLocal(spec, node.$ref), cache, stack);
  if (!found) {
    for (const value of Object.values(node)) {
      if (value && typeof value === "object" && reachesDynamicRef(spec, value, cache, stack)) {
        found = true;
        break;
      }
    }
  }
  stack.delete(node);
  cache.set(node, found);
  return found;
}

// Anchors a schema binds in its own $defs: { itemType: { $ref: Planet } }.
function boundAnchors(node) {
  const anchors = {};
  for (const definition of Object.values(node?.$defs || {})) {
    if (definition && typeof definition === "object" && typeof definition.$dynamicAnchor === "string") {
      const { $dynamicAnchor, ...rest } = definition;
      anchors[$dynamicAnchor] = rest;
    }
  }
  return anchors;
}

export function bindDynamicRefs(spec) {
  const cache = new WeakMap();
  if (!reachesDynamicRef(spec, spec.paths, cache) && !reachesDynamicRef(spec, spec.components, cache) && !reachesDynamicRef(spec, spec.webhooks, cache)) {
    return spec;
  }
  // A copy of a template with $dynamicRefs replaced from scope. Templates
  // reached through $refs are written out in place; a $ref seen again on the
  // same path stays a $ref, so recursive schemas end.
  const bind = (node, scope, refs) => {
    if (Array.isArray(node)) return node.map((item) => bind(item, scope, refs));
    if (!node || typeof node !== "object") return node;
    if (typeof node.$dynamicRef === "string") {
      const anchor = node.$dynamicRef.replace(/^.*#/, "");
      const { $dynamicRef, ...rest } = node;
      const target = scope[anchor] ? bind(scope[anchor], scope, refs) : {};
      return Object.keys(rest).length > 0 ? { ...bind(rest, scope, refs), allOf: [target] } : target;
    }
    const inner = { ...scope, ...Object.fromEntries(Object.entries(boundAnchors(node)).filter(([name]) => !(name in scope))) };
    const copy = {};
    for (const [key, value] of Object.entries(node)) {
      if (key === "$defs" || key === "$dynamicAnchor" || key === "$id") continue;
      copy[key] = bind(value, inner, refs);
    }
    if (typeof node.$ref === "string" && !refs.has(node.$ref)) {
      const target = resolveLocal(spec, node.$ref);
      if (target && reachesDynamicRef(spec, target, cache)) {
        delete copy.$ref;
        const written = bind(target, inner, new Set([...refs, node.$ref]));
        return Object.keys(copy).length > 0 ? { ...copy, allOf: [...(copy.allOf || []), written] } : written;
      }
    }
    return copy;
  };
  const visit = (node) => {
    if (Array.isArray(node)) return node.map(visit);
    if (!node || typeof node !== "object") return node;
    if (reachesDynamicRef(spec, node, cache) && (typeof node.$ref === "string" || typeof node.$dynamicRef === "string" || node.$defs)) {
      return bind(node, {}, new Set());
    }
    const copy = {};
    for (const [key, value] of Object.entries(node)) copy[key] = visit(value);
    return copy;
  };
  return visit(spec);
}
