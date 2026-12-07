// Example values checked against OpenAPI schemas with Ajv, the standard
// JSON Schema validator, instead of hand-written rules.
//
// OpenAPI 3.0 schemas are a draft-04 dialect (boolean exclusiveMinimum,
// `nullable`), so they use ajv-draft-04; OpenAPI 3.1 schemas are JSON Schema
// 2020-12, so they use Ajv2020. Formats come from ajv-formats (date and
// date-time as RFC 3339). This is the same combination other OpenAPI
// validators use.
//
// OpenAPI's read/write context is not part of JSON Schema: a request must not
// send readOnly properties and a response must not show writeOnly ones, and
// a required readOnly property is required only in responses. Each spec is
// copied once per context with those rules written in as plain schema, so
// Ajv enforces them at every depth, inside $refs and oneOf options too.

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Ajv04 = require("ajv-draft-04");
const Ajv2020 = require("ajv/dist/2020").default;
const addFormats = require("ajv-formats");

const FORBIDDEN = "x-repodocs-forbidden";

// How deep values are checked; the generator builds examples to the same depth.
export const MAX_CHECK_DEPTH = 10;

const contexts = new WeakMap(); // spec -> { ajv, ids: {request, response, value} }

function newAjv(spec) {
  // 3.0 uses JSON Schema draft-04 rules with OpenAPI extensions; 3.1 and
  // later use JSON Schema 2020-12.
  const Ajv = /^3\.(?:[1-9]|\d{2,})/.test(String(spec?.openapi || "")) ? Ajv2020 : Ajv04;
  const ajv = new Ajv({
    strict: false, // OpenAPI adds keywords (example, discriminator, xml, x-*) that JSON Schema does not have
    allErrors: true,
    verbose: true,
    logger: false,
    validateSchema: false,
    unicodeRegExp: true
  });
  addFormats(ajv);
  // OpenAPI's own number and string formats carry no extra rule here.
  for (const format of ["int32", "int64", "float", "double", "byte", "binary", "password", "media-range"]) {
    if (!ajv.formats[format]) ajv.addFormat(format, true);
  }
  return ajv;
}

// A deep copy of a schema with the read/write rules for one context written
// in, and every local $ref pointed at the copy of the spec for that context.
//
// An object that declares properties and says nothing about others is treated
// as closed: in docs, a field the schema does not define is almost always a
// typo or an invented field.
//
// Composition is closed once, at its root. A part (a member of an allOf, or
// an option of a oneOf/anyOf that sits beside properties or an allOf) lists
// only some of the properties, so it stays open; the root gets the union of
// every property name its parts can declare and rejects anything else. This
// is what unevaluatedProperties does in JSON Schema 2019-09 and later, written
// so that draft-04 (OpenAPI 3.0) can check it too. A root whose parts allow
// other properties (additionalProperties, patternProperties) stays open.
//
// Only components.schemas is registered with Ajv, so a $ref into it stays a
// $ref; a $ref anywhere else (a schema inline under paths, say) is copied in
// place. The rest of the spec is never given to Ajv: links, examples and
// defaults hold objects with "id" or "$id" keys that Ajv would read as
// schema ids.
function resolveLocal(spec, ref) {
  return ref.slice(2).split("/").map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~")).reduce((current, segment) => current?.[segment], spec);
}

// Every property name a schema can declare through its own properties and its
// allOf, oneOf, anyOf, then and else parts, and whether any part leaves the
// object open to other names.
function declaredNames(node, spec, visited = new Set()) {
  const names = new Set();
  let open = false;
  const visit = (current) => {
    if (!current || typeof current !== "object" || visited.has(current)) return;
    visited.add(current);
    if (typeof current.$ref === "string" && current.$ref.startsWith("#/")) {
      visit(spec ? resolveLocal(spec, current.$ref) : null);
    }
    if (current.additionalProperties !== undefined && current.additionalProperties !== false) open = true;
    if (current.patternProperties || (current.unevaluatedProperties !== undefined && current.unevaluatedProperties !== false)) open = true;
    if (current.properties && typeof current.properties === "object") {
      for (const name of Object.keys(current.properties)) names.add(name);
    }
    if (Array.isArray(current.required)) {
      for (const name of current.required) names.add(name);
    }
    for (const keyword of ["allOf", "oneOf", "anyOf"]) {
      if (Array.isArray(current[keyword])) current[keyword].forEach(visit);
    }
    visit(current.then);
    visit(current.else);
  };
  visit(node);
  return { names, open };
}

// Contradictions in a spec's own schemas that no example can satisfy
// (Cloudflare: errors is { type: object, allOf: [an array schema] }). The
// check settles each one the way the spec's author evidently meant, and lists
// it here so the run can say so, instead of failing every doc that uses it.
const contradictions = new WeakMap();
function noteContradiction(spec, text) {
  if (!spec || typeof spec !== "object") return;
  if (!contradictions.has(spec)) contradictions.set(spec, new Set());
  contradictions.get(spec).add(text);
}
export function schemaContradictions(spec) {
  return [...(contradictions.get(spec) || [])];
}

// The JSON types a schema allows, or null when it does not say.
function typesOf(spec, schema, depth = 0) {
  const resolved = typeof schema?.$ref === "string" ? resolveLocal(spec, schema.$ref) : schema;
  if (!resolved || typeof resolved !== "object" || depth > 6) return null;
  let types = null;
  if (resolved.type !== undefined) types = new Set([].concat(resolved.type));
  else if (resolved.properties) types = new Set(["object"]);
  else if (resolved.items) types = new Set(["array"]);
  if (types && resolved.nullable === true) types.add("null");
  if (!types && Array.isArray(resolved.anyOf || resolved.oneOf)) {
    // The types of the options, when every option says.
    const options = (resolved.anyOf || resolved.oneOf).map((option) => typesOf(spec, option, depth + 1));
    if (options.length > 0 && options.every(Boolean)) types = new Set(options.flatMap((option) => [...option]));
  }
  if (Array.isArray(resolved.enum) && resolved.enum.length > 0) {
    // An enum narrows the types to those of its values ({ type: object,
    // enum: [null], nullable: true } allows only null).
    const valueTypes = new Set(resolved.enum.map((value) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value === "number" ? (Number.isInteger(value) ? "integer" : "number") : typeof value)));
    types = types ? new Set([...types].filter((type) => valueTypes.has(type) || (type === "number" && valueTypes.has("integer")))) : valueTypes;
  }
  if (types?.has("number")) types.add("integer");
  for (const part of Array.isArray(resolved.allOf) ? resolved.allOf : []) {
    const partTypes = typesOf(spec, part, depth + 1);
    if (!partTypes) continue;
    types = types ? new Set([...types].filter((type) => partTypes.has(type) || (type === "integer" && partTypes.has("number")))) : partTypes;
  }
  return types;
}
const disjoint = (left, right) => left && right && ![...left].some((type) => right.has(type) || (type === "integer" && right.has("number")) || (type === "number" && right.has("integer")));

// Marks the "or null" option written in for a nullable schema with no type.
const NULL_OPTION = "x-repodocs-null-option";

// Whether the options of a node's oneOf/anyOf are parts of a larger object
// (they sit beside properties or an allOf) rather than whole alternatives.
const optionsArePartial = (node, isPart) => isPart || Boolean(node.allOf) || Boolean(node.properties && Object.keys(node.properties).length > 0);

function forContext(node, context, id, seen = new Map(), partOfAllOf = false, spec = null, inlining = new Set()) {
  if (Array.isArray(node)) {
    return node.map((item) => forContext(item, context, id, seen, partOfAllOf, spec, inlining));
  }
  if (!node || typeof node !== "object") {
    return node;
  }
  const key = partOfAllOf ? `allOf:${id}` : id;
  const seenHere = seen.get(key) || new Map();
  seen.set(key, seenHere);
  if (seenHere.has(node)) {
    return seenHere.get(node);
  }
  const copy = {};
  seenHere.set(node, copy);
  // A type that contradicts the schema's own allOf parts: the parts win.
  let skipType = false;
  if (node.type !== undefined && Array.isArray(node.allOf)) {
    const own = new Set([].concat(node.type));
    if (node.nullable === true) own.add("null");
    const fromParts = typesOf(spec, { allOf: node.allOf });
    if (disjoint(own, fromParts)) {
      skipType = true;
      noteContradiction(spec, `a schema says type ${[...own].join(" or ")}, but its allOf parts say ${[...fromParts].join(" or ")}; the allOf parts were used${node.description ? ` ("${String(node.description).slice(0, 60)}")` : ""}`);
    }
  }
  for (const [name, value] of Object.entries(node)) {
    if (skipType && name === "type") continue;
    if (name === "$ref" && typeof value === "string" && value.startsWith("#/components/schemas/")) {
      copy.$ref = `${id}${value}`;
    } else if (name === "$ref" && typeof value === "string" && value.startsWith("#/")) {
      const target = spec ? resolveLocal(spec, value) : null;
      if (target && typeof target === "object" && !inlining.has(value)) {
        const inner = new Set(inlining).add(value);
        Object.assign(copy, forContext(target, context, id, new Map(), partOfAllOf, spec, inner));
      }
    } else if (["example", "examples", "default", "xml", "externalDocs", "discriminator", "$id", "id", "$schema", "$comment"].includes(name) || name.startsWith("x-")) {
      // Annotations and ids: not needed to check values, and some hold "id" keys Ajv would misread.
    } else if (name === "allOf") {
      copy.allOf = forContext(value, context, id, seen, true, spec, inlining);
      // A property two parts both declare (Box: options in both parts of a
      // template field) is checked once, here, against the parts merged; the
      // parts themselves leave it open (see sharedProperties).
      const shared = sharedPropertiesOf(spec, node);
      // A name an enclosing allOf merges itself is left to that allOf.
      const mergedOutside = sharedProperties(spec).get(node);
      if (shared.size > 0) {
        copy.properties = copy.properties || {};
        for (const [property, schemas] of shared) {
          if (mergedOutside?.has(property)) continue;
          copy.properties[property] = forContext(mergeSchemas(spec, schemas), context, id, new Map(), false, spec, inlining);
        }
      }
    } else if ((name === "oneOf" || name === "anyOf") && Array.isArray(value)) {
      copy[name] = forContext(value, context, id, seen, optionsArePartial(node, partOfAllOf), spec, inlining);
    } else if (name === "properties" && value && typeof value === "object") {
      // Property names are data, not keywords: copy each property's schema.
      copy.properties = {};
      const openHere = sharedProperties(spec).get(node);
      for (const [property, schema] of Object.entries(value)) {
        if (copy.properties[property]) continue; // already merged from the parts
        copy.properties[property] = openHere?.has(property) ? {} : forContext(schema, context, id, seen, false, spec, inlining);
      }
    } else {
      copy[name] = forContext(value, context, id, seen, false, spec, inlining);
    }
  }
  const exempt = exemptNames(spec).get(node);
  if (exempt && copy.additionalProperties !== undefined && copy.additionalProperties !== true) {
    copy.properties = copy.properties || {};
    for (const name of exempt) if (!(name in copy.properties)) copy.properties[name] = {};
    // A count of the part's own properties leaves room for the other parts' names.
    if (typeof copy.maxProperties === "number") copy.maxProperties += exempt.size;
  }
  // OpenAPI 3.0 nullable with an enum that leaves null out: 3.0.3 reads the
  // enum as excluding null, but the field is nullable on purpose and real
  // APIs (GitHub's, among others) return null there, so null is allowed.
  if (node.nullable === true && Array.isArray(copy.enum) && !copy.enum.includes(null)) {
    copy.enum = [...copy.enum, null];
  }
  // OpenAPI 3.0 nullable is written into plain JSON Schema here: a type
  // gains "null". Without a type (allOf: [$ref] with nullable: true, a
  // common 3.0 idiom), Ajv's own nullable keyword refuses to compile, so the
  // schema becomes "this, or null"; the null option is marked so a non-null
  // value is never reported against it.
  delete copy.nullable;
  let nullableWrap = false;
  if (node.nullable === true) {
    if (typeof copy.type === "string") copy.type = [copy.type, "null"];
    else if (Array.isArray(copy.type)) copy.type = [...new Set([...copy.type, "null"])];
    else nullableWrap = true;
  } else if (Array.isArray(node.allOf) && node.allOf.some((part) => (typeof part?.$ref === "string" ? resolveLocal(spec, part.$ref) : part)?.nullable === true)) {
    // nullable on one allOf part (Cloudflare: a config row "or null") is
    // read as the author meant it, for the whole schema; strictly, the other
    // parts still rule null out.
    const parts = node.allOf.map((part) => (typeof part?.$ref === "string" ? resolveLocal(spec, part.$ref) : part));
    if (!parts.every((part) => part?.nullable === true || part?.type === undefined)) {
      noteContradiction(spec, "an allOf part says nullable, but another part's type rules null out; null was allowed");
    }
    nullableWrap = true;
  }
  const declaresProperties = node.properties && typeof node.properties === "object" && Object.keys(node.properties).length > 0;
  const composed = Boolean(node.allOf) || (declaresProperties && Boolean(node.oneOf || node.anyOf));
  const refToPart = typeof node.$ref === "string" && partComponents(spec).has(node.$ref) && Object.keys(node).length === 1;
  if (!partOfAllOf && node.additionalProperties === undefined && !node.patternProperties && node.unevaluatedProperties === undefined) {
    if (declaresProperties && !composed) {
      // A required name the spec forgot to define (Box: required [id] next
      // to properties {login}) is still allowed: JSON Schema only requires it.
      for (const name of Array.isArray(node.required) ? node.required : []) {
        if (!(name in copy.properties)) copy.properties[name] = {};
      }
      copy.additionalProperties = false;
    } else if (composed || refToPart) {
      const { names, open } = declaredNames(node, spec);
      if (!open && names.size > 0) {
        // draft-04 ignores keywords beside a $ref, so a bare $ref is wrapped.
        const target = refToPart ? { allOf: [{ ...copy }] } : copy;
        target.properties = target.properties || {};
        for (const name of names) {
          if (!(name in target.properties)) target.properties[name] = {};
        }
        target.additionalProperties = false;
        if (refToPart) {
          for (const key of Object.keys(copy)) delete copy[key];
          Object.assign(copy, target);
        }
      }
    }
  }
  // readOnly properties leave requests, writeOnly ones leave responses.
  const hidden = context === "request" ? "readOnly" : context === "response" ? "writeOnly" : null;
  if (hidden && node.properties && typeof node.properties === "object") {
    // A property is hidden if it says so itself, through a $ref, or in an
    // allOf part ({ allOf: [{ $ref: Id }], readOnly: true }).
    const isHidden = (schema, depth = 0) => {
      if (!schema || typeof schema !== "object" || depth > 4) return false;
      if (schema[hidden] === true) return true;
      if (typeof schema.$ref === "string" && schema.$ref.startsWith("#/") && isHidden(resolveLocal(spec, schema.$ref), depth + 1)) return true;
      return Array.isArray(schema.allOf) && schema.allOf.some((part) => isHidden(part, depth + 1));
    };
    const removed = Object.entries(node.properties).filter(([, schema]) => isHidden(schema)).map(([name]) => name);
    if (removed.length > 0) {
      for (const name of removed) {
        copy.properties[name] = { not: {}, [FORBIDDEN]: hidden };
      }
      if (Array.isArray(copy.required)) {
        copy.required = copy.required.filter((name) => !removed.includes(name));
      }
    }
  }
  // OpenAPI: a readOnly property in a required list is required in responses
  // only (and writeOnly in requests only). Another allOf part that requires a
  // name one part marks readOnly (Cloudflare's batch patches require the id
  // their base marks readOnly) does not make a request send it.
  const hiddenElsewhere = hidden ? sharedHidden(spec).get(node)?.get(hidden) : null;
  if (hiddenElsewhere && Array.isArray(copy.required)) {
    copy.required = copy.required.filter((name) => !hiddenElsewhere.has(name));
  }
  if (nullableWrap) {
    return { anyOf: [copy, { type: "null", [NULL_OPTION]: true }] };
  }
  return copy;
}

// The members of an allOf, flattened through $refs and nested allOfs, with
// the node's own properties as one more member.
function allOfMembers(spec, node, depth = 0) {
  const members = [];
  if (node.properties) members.push(node);
  for (const part of Array.isArray(node.allOf) ? node.allOf : []) {
    const target = typeof part?.$ref === "string" ? resolveLocal(spec, part.$ref) : part;
    if (!target || typeof target !== "object") continue;
    if (target.properties) members.push(target);
    if (Array.isArray(target.allOf) && depth < 6) members.push(...allOfMembers(spec, { allOf: target.allOf }, depth + 1));
  }
  return members;
}

// Properties declared by two or more members of a node's allOf, with each
// member's schema for them: Map(name -> [schema, ...]).
function sharedPropertiesOf(spec, node) {
  const byName = new Map();
  for (const member of allOfMembers(spec, node)) {
    for (const [name, schema] of Object.entries(member.properties || {})) {
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(schema);
    }
  }
  return new Map([...byName].filter(([, schemas]) => schemas.length > 1));
}

// For every allOf member in the spec, the property names it shares with
// another member: those stay open inside the member, since the allOf checks
// them merged. WeakMap(member -> Set(names)), per spec.
const sharedCache = new WeakMap();
// allOf parts that give "every other property" a schema (additionalProperties)
// beside a part that names properties of its own (Cloudflare: other keys are
// strings or null, and count is a number). Read strictly, the first part
// applies to count too and no value fits; the author meant it for the names
// no part declares. Map(part -> Set(names the other parts declare)).
const exemptCache = new WeakMap();
function exemptNames(spec) {
  if (!spec || typeof spec !== "object") return new WeakMap();
  if (exemptCache.has(spec)) return exemptCache.get(spec);
  const exempt = new WeakMap();
  const visited = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object" || visited.has(node)) return;
    visited.add(node);
    if (Array.isArray(node.allOf)) {
      const parts = node.allOf.map((part) => (typeof part?.$ref === "string" ? resolveLocal(spec, part.$ref) : part)).filter((part) => part && typeof part === "object");
      for (const part of parts) {
        const closed = part.additionalProperties === false;
        if (!closed && (!part.additionalProperties || typeof part.additionalProperties !== "object")) continue;
        const names = exempt.get(part) || new Set();
        for (const member of allOfMembers(spec, node)) {
          if (member === part) continue;
          for (const [name, schema] of Object.entries(member.properties || {})) {
            if (part.properties?.[name]) continue;
            names.add(name);
            if (closed) {
              noteContradiction(spec, `one allOf part allows no properties but its own, but another part defines '${name}'; '${name}' was checked against the part that names it`);
            } else if (disjoint(typesOf(spec, schema), typesOf(spec, part.additionalProperties))) {
              noteContradiction(spec, `one allOf part gives every other property type ${[...typesOf(spec, part.additionalProperties)].join(" or ")}, but another part defines '${name}' as ${[...typesOf(spec, schema)].join(" or ")}; '${name}' was checked against the part that names it`);
            }
          }
        }
        if (names.size > 0) exempt.set(part, names);
      }
    }
    for (const child of Object.values(node)) walk(child);
  };
  walk(spec);
  exemptCache.set(spec, exempt);
  return exempt;
}

// For each allOf member, the shared names another member marks readOnly or
// writeOnly: Map("readOnly" | "writeOnly" -> Set(name)).
const sharedHiddenCache = new WeakMap();
function sharedHidden(spec) {
  if (!spec || typeof spec !== "object") return new WeakMap();
  sharedProperties(spec);
  return sharedHiddenCache.get(spec) || new WeakMap();
}
function marksHidden(spec, schema, flag, depth = 0) {
  if (!schema || typeof schema !== "object" || depth > 4) return false;
  if (schema[flag] === true) return true;
  if (typeof schema.$ref === "string" && schema.$ref.startsWith("#/") && marksHidden(spec, resolveLocal(spec, schema.$ref), flag, depth + 1)) return true;
  return Array.isArray(schema.allOf) && schema.allOf.some((part) => marksHidden(spec, part, flag, depth + 1));
}

function sharedProperties(spec) {
  if (!spec || typeof spec !== "object") return new WeakMap();
  if (sharedCache.has(spec)) return sharedCache.get(spec);
  const open = new WeakMap();
  const hiddenNames = new WeakMap();
  const visited = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object" || visited.has(node)) return;
    visited.add(node);
    if (Array.isArray(node.allOf)) {
      const shared = sharedPropertiesOf(spec, node);
      if (shared.size > 0) {
        for (const member of allOfMembers(spec, node)) {
          if (member === node) continue;
          const names = open.get(member) || new Set();
          const flags = hiddenNames.get(member) || new Map([["readOnly", new Set()], ["writeOnly", new Set()]]);
          for (const [name, schemas] of shared) {
            if (!member.properties?.[name]) continue;
            names.add(name);
            for (const flag of ["readOnly", "writeOnly"]) {
              if (schemas.some((schema) => marksHidden(spec, schema, flag))) flags.get(flag).add(name);
            }
          }
          open.set(member, names);
          hiddenNames.set(member, flags);
        }
        // A part that is itself an allOf would merge the name again, without
        // the parts after it: mark it, so it leaves the name to this allOf.
        const composites = (parts, depth = 0) => {
          for (const part of parts) {
            const target = typeof part?.$ref === "string" ? resolveLocal(spec, part.$ref) : part;
            if (!target || typeof target !== "object" || !Array.isArray(target.allOf) || depth > 6) continue;
            const names = open.get(target) || new Set();
            for (const name of shared.keys()) names.add(name);
            open.set(target, names);
            composites(target.allOf, depth + 1);
          }
        };
        composites(node.allOf);
      }
    }
    for (const child of Object.values(node)) walk(child);
  };
  walk(spec);
  sharedCache.set(spec, open);
  sharedHiddenCache.set(spec, hiddenNames);
  return open;
}

// Several schemas for one property merged into one: properties merged by
// name (recursively), array items merged, required lists joined, allOf parts
// kept; for any other keyword the last schema's value is used.
function mergeSchemas(spec, schemas, depth = 0) {
  const resolved = schemas.map((schema) => (typeof schema?.$ref === "string" ? resolveLocal(spec, schema.$ref) : schema)).filter((schema) => schema && typeof schema === "object");
  if (resolved.length <= 1 || depth > 6) return resolved[0] || {};
  // Parts that disagree on the type (a success envelope's result object, a
  // failure envelope's result null): the later part overrides.
  const partTypes = resolved.map((schema) => typesOf(spec, schema));
  for (let index = resolved.length - 1; index > 0; index -= 1) {
    const earlier = partTypes.slice(0, index).find((types) => disjoint(types, partTypes[index]));
    if (earlier) {
      noteContradiction(spec, `allOf parts give one property types that cannot both hold (${[...earlier].join(" or ") || "nothing"}, then ${[...partTypes[index]].join(" or ") || "nothing"}); the later part was used`);
      return mergeSchemas(spec, resolved.slice(index), depth);
    }
  }
  const merged = {};
  const properties = new Map();
  const items = [];
  const required = new Set();
  const allOf = [];
  for (const schema of resolved) {
    for (const [key, value] of Object.entries(schema)) {
      if (key === "properties" && value && typeof value === "object") {
        for (const [name, child] of Object.entries(value)) {
          if (!properties.has(name)) properties.set(name, []);
          properties.get(name).push(child);
        }
      } else if (key === "items" && value) {
        items.push(value);
      } else if (key === "required" && Array.isArray(value)) {
        value.forEach((name) => required.add(name));
      } else if (key === "allOf" && Array.isArray(value)) {
        allOf.push(...value);
      } else {
        // A later part overrides an earlier one (Cloudflare's failure envelope
        // narrows success to false over the common envelope's true); the
        // generator reads allOf parts the same way.
        merged[key] = value;
      }
    }
  }
  if (properties.size > 0) merged.properties = Object.fromEntries([...properties].map(([name, list]) => [name, list.length > 1 ? mergeSchemas(spec, list, depth + 1) : list[0]]));
  if (items.length > 0) merged.items = items.length > 1 ? mergeSchemas(spec, items, depth + 1) : items[0];
  if (required.size > 0) merged.required = [...required];
  if (allOf.length > 0) merged.allOf = allOf;
  return merged;
}

// Components used anywhere as a part (an allOf member, or an option of a
// oneOf/anyOf beside properties or an allOf). Their registered copy stays
// open; wherever one is used whole, the $ref is closed in place.
const partCache = new WeakMap();
function partComponents(spec) {
  if (!spec || typeof spec !== "object") return new Set();
  if (partCache.has(spec)) return partCache.get(spec);
  const parts = new Set();
  const visited = new Set();
  const walk = (node, isPart = false) => {
    if (!node || typeof node !== "object" || visited.has(node)) return;
    visited.add(node);
    if (Array.isArray(node.allOf)) {
      for (const part of node.allOf) {
        if (typeof part?.$ref === "string") parts.add(part.$ref);
        // An inline allOf member holding a oneOf/anyOf: its options are parts too.
        for (const keyword of ["oneOf", "anyOf"]) {
          for (const option of Array.isArray(part?.[keyword]) ? part[keyword] : []) {
            if (typeof option?.$ref === "string") parts.add(option.$ref);
          }
        }
      }
    }
    for (const keyword of ["oneOf", "anyOf"]) {
      if (Array.isArray(node[keyword]) && optionsArePartial(node, false)) {
        for (const option of node[keyword]) if (typeof option?.$ref === "string") parts.add(option.$ref);
      }
    }
    for (const child of Object.values(node)) walk(child);
  };
  walk(spec);
  // An option of a oneOf that is itself an allOf member is a part too.
  let grew = true;
  while (grew) {
    grew = false;
    for (const ref of [...parts]) {
      const target = resolveLocal(spec, ref);
      for (const keyword of ["oneOf", "anyOf"]) {
        for (const option of Array.isArray(target?.[keyword]) ? target[keyword] : []) {
          if (typeof option?.$ref === "string" && !parts.has(option.$ref)) {
            parts.add(option.$ref);
            grew = true;
          }
        }
      }
    }
  }
  partCache.set(spec, parts);
  return parts;
}

function contextFor(spec) {
  if (!contexts.has(spec)) {
    const ajv = newAjv(spec);
    const ids = {};
    const allOfParts = partComponents(spec);
    for (const context of ["request", "response", "value"]) {
      ids[context] = `openapi-${context}`;
      const schemas = {};
      for (const [name, schema] of Object.entries(spec?.components?.schemas || {})) {
        schemas[name] = forContext(schema, context, ids[context], new Map(), allOfParts.has(`#/components/schemas/${name}`), spec);
      }
      ajv.addSchema({ components: { schemas } }, ids[context]);
    }
    contexts.set(spec, { ajv, ids, compiled: { request: new WeakMap(), response: new WeakMap(), value: new WeakMap() } });
  }
  return contexts.get(spec);
}

const contextOf = (kind) => (kind === "request" ? "request" : kind === "response" || kind === "error response" ? "response" : "value");

// A compiled validator for a schema in a context, or null if Ajv cannot
// compile it (an unsupported regular expression, say). A pattern that does
// not compile is dropped rather than failing the whole check.
function validatorFor(spec, schema, kind) {
  const state = contextFor(spec);
  const context = contextOf(kind);
  const cache = state.compiled[context];
  if (schema && typeof schema === "object" && cache.has(schema)) {
    return cache.get(schema);
  }
  let validate = null;
  let failure = null;
  const prepared = withoutBrokenPatterns(forContext(schema, context, state.ids[context], new Map(), false, spec));
  try {
    validate = state.ajv.compile(prepared);
  } catch (error) {
    // Never a silent pass: a schema that cannot be compiled is reported, so
    // the doc says it was not checked instead of looking checked.
    failure = String(error?.message || error).split("\n")[0].slice(0, 200);
  }
  const result = validate || { failure };
  if (schema && typeof schema === "object") {
    cache.set(schema, result);
  }
  return result;
}

// A pattern the spec writes in a regex dialect JavaScript cannot read (PCRE
// lookbehind variants, possessive quantifiers) is dropped on its own; every
// other rule in the schema is still checked.
function withoutBrokenPatterns(node, seen = new WeakSet()) {
  if (!node || typeof node !== "object" || seen.has(node)) return node;
  seen.add(node);
  if (typeof node.pattern === "string") {
    try {
      new RegExp(node.pattern, "u");
    } catch {
      try {
        new RegExp(node.pattern);
      } catch {
        delete node.pattern;
      }
    }
  }
  if (node.patternProperties && typeof node.patternProperties === "object") {
    for (const key of Object.keys(node.patternProperties)) {
      try {
        new RegExp(key, "u");
      } catch {
        delete node.patternProperties[key];
      }
    }
  }
  for (const value of Object.values(node)) withoutBrokenPatterns(value, seen);
  return node;
}

// "/payees/0/address/line1" -> "payees[].address.line1"
function labelOf(instancePath, prefix = "") {
  const parts = instancePath.split("/").slice(1).map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"));
  let label = prefix;
  for (const part of parts) {
    label = /^\d+$/.test(part) ? `${label}[]` : label ? `${label}.${part}` : part;
  }
  return label;
}

function depthOf(instancePath) {
  return instancePath === "" ? 0 : instancePath.split("/").length - 1;
}

const article = (word) => (/^[aeiou]/.test(word) ? "an" : "a");

export function jsonTypeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

// One Ajv error as a sentence. where() names the value: "request example
// field 'payees[].email'" or "the request example".
function describe(error, kind, prefix) {
  const label = labelOf(error.instancePath, prefix);
  const where = label ? `${kind} example field '${label}'` : `the ${kind} example`;
  const value = error.data;
  const shown = typeof value === "string" ? `'${value}'` : JSON.stringify(value);
  switch (error.keyword) {
    case "type": {
      const wanted = [].concat(error.params.type).filter((type) => type !== "null");
      if (value === null) return `${where} is null, but the spec does not allow null (it says ${wanted.join(" or ")})`;
      return `${where} is ${article(jsonTypeOf(value))} ${jsonTypeOf(value)}, but the spec says ${wanted.join(" or ")}`;
    }
    case "enum":
      return `${kind} example field '${label}' uses ${shown}, which is not one of its allowed values (${(error.params.allowedValues || error.schema || []).join(", ")})`;
    case "const":
      return `${where} is ${shown}, but the spec allows only ${JSON.stringify(error.params.allowedValue)}`;
    case "format":
      return `${where} is ${shown}, which is not a valid ${error.params.format}`;
    case "pattern":
      return `${where} is ${shown}, which does not match the spec's pattern ${error.params.pattern}`;
    case "minLength":
      return `${where} is ${[...String(value)].length} characters, shorter than the spec's minimum length of ${error.params.limit}`;
    case "maxLength":
      return `${where} is ${[...String(value)].length} characters, longer than the spec's maximum length of ${error.params.limit}`;
    case "minimum":
    case "exclusiveMinimum":
      return `${where} is ${value}, below the spec's ${error.keyword === "minimum" && error.params.comparison === ">=" ? "minimum" : "exclusive minimum"} of ${error.params.limit}`;
    case "maximum":
    case "exclusiveMaximum":
      return `${where} is ${value}, above the spec's ${error.keyword === "maximum" && error.params.comparison === "<=" ? "maximum" : "exclusive maximum"} of ${error.params.limit}`;
    case "multipleOf":
      return `${where} is ${value}, not a multiple of ${error.params.multipleOf}`;
    case "minItems":
      return `${where} has ${value.length} items, fewer than the spec's minimum of ${error.params.limit}`;
    case "maxItems":
      return `${where} has ${value.length} items, more than the spec's maximum of ${error.params.limit}`;
    case "uniqueItems":
      return `${where} repeats an item, but the spec says its items are unique`;
    case "required": {
      const missing = label ? `${label}.${error.params.missingProperty}` : error.params.missingProperty;
      return `${kind} example field '${missing}' is missing, and the spec requires it`;
    }
    case "additionalProperties": {
      const extra = label ? `${label}.${error.params.additionalProperty}` : error.params.additionalProperty;
      if (error.params.otherOption) {
        return `${kind} example field '${extra}' belongs to a different option than the other fields of ${label ? `'${label}'` : `the ${kind} example`}; the spec allows the fields of one option at a time`;
      }
      return `${kind} example field '${extra}' is not defined`;
    }
    case "unevaluatedProperties": {
      const extra = label ? `${label}.${error.params.unevaluatedProperty}` : error.params.unevaluatedProperty;
      return `${kind} example field '${extra}' is not defined`;
    }
    case "not":
      if (error.parentSchema?.[FORBIDDEN] === "readOnly") return `request example sends '${label}', which is readOnly`;
      if (error.parentSchema?.[FORBIDDEN] === "writeOnly") return `response example shows '${label}', which is writeOnly`;
      return `${where} matches a shape the spec rules out`;
    case "minProperties":
    case "maxProperties":
    case "dependencies":
    case "dependentRequired":
    case "propertyNames":
    case "contains":
      return `${where} ${error.message}`;
    default:
      return null;
  }
}

// oneOf/anyOf: an example fits if it fits any one option, as far as docs are
// concerned (OpenAPI examples often fit several options of a oneOf that has
// no discriminator). Only the errors of the option it fits best are kept.
//
// Each failed choice is settled by checking the value against every option
// on its own: Ajv reports errors inside a $ref with paths relative to the
// referenced schema, so the errors cannot be told apart by schema path. Any
// error an option produced is dropped, and the best option's errors are put
// back. The best option is the one with the fewest errors that will be shown
// (reportable), so an option is not chosen for its quiet failures, such as
// a missing required field in a response.
const optionValidators = new WeakMap();
function optionErrors(ajv, option, data, instancePath, reportable) {
  if (!option || typeof option !== "object") return [];
  if (!optionValidators.has(option)) {
    let validate = null;
    try {
      validate = ajv.compile(option);
    } catch {
      validate = null;
    }
    optionValidators.set(option, validate);
  }
  const validate = optionValidators.get(option);
  if (!validate || validate(data)) return [];
  const errors = (validate.errors || []).map((error) => ({ ...error, instancePath: `${instancePath}${error.instancePath}` }));
  return bestOptionErrors(errors, reportable, ajv);
}

const signature = (error) => `${error.instancePath}|${error.keyword}|${JSON.stringify(error.params)}`;

function bestOptionErrors(errors, reportable = () => true, ajv = null) {
  const choiceFailures = errors.filter((error) => (error.keyword === "oneOf" || error.keyword === "anyOf"));
  let kept = errors.filter((error) => error.keyword !== "oneOf" && error.keyword !== "anyOf");
  // Deepest choice first, so nested choices are resolved before their parents.
  choiceFailures.sort((left, right) => right.instancePath.length - left.instancePath.length || right.schemaPath.length - left.schemaPath.length);
  for (const failure of choiceFailures) {
    const options = Array.isArray(failure.schema) ? failure.schema : null;
    if (!ajv || !options) continue;
    // The written-in "or null" option says nothing useful about a non-null value.
    const considered = options.filter((option) => !(option?.[NULL_OPTION] && failure.data !== null));
    const perOption = considered.map((option) => optionErrors(ajv, option, failure.data, failure.instancePath, reportable));
    const leftOut = options.filter((option) => !considered.includes(option)).flatMap((option) => optionErrors(ajv, option, failure.data, failure.instancePath, reportable));
    const produced = new Set([...perOption.flat(), ...leftOut].map(signature));
    // Errors an option produced, under any path.
    const withinChoice = (error) => produced.has(signature(error)) && (error.instancePath === failure.instancePath || error.instancePath.startsWith(`${failure.instancePath}/`));
    kept = kept.filter((error) => !withinChoice(error));
    if (failure.keyword === "oneOf" && failure.params?.passingSchemas) {
      continue; // it fits more than one option: fine for an example
    }
    if (perOption.some((list) => list.length === 0)) {
      continue; // fits an option once nested choices are settled
    }
    // An option that turns the value away outright (wrong type, not in its
    // enum) is a worse fit than one the value matches in kind but gets
    // details wrong in.
    const rejects = (list) => list.some((error) => error.instancePath === failure.instancePath && ["type", "enum", "const"].includes(error.keyword));
    // A field of the value whose fixed values this option rules out (a
    // discriminator such as action or type): the value is another option.
    const childPath = (error) => error.instancePath.startsWith(`${failure.instancePath}/`) && !error.instancePath.slice(failure.instancePath.length + 1).includes("/");
    const tagMismatch = (list) => list.find((error) => childPath(error) && ["enum", "const"].includes(error.keyword));
    // Among equal fits, the option that defines more of the value's fields.
    const keys = failure.data && typeof failure.data === "object" && !Array.isArray(failure.data) ? Object.keys(failure.data) : [];
    const overlap = (option) => keys.filter((key) => option?.properties && key in option.properties).length;
    const weight = (list, index) => (rejects(list) ? 1e6 : 0) + (tagMismatch(list) ? 1e3 : 0) + list.filter(reportable).length - overlap(considered[index]) * 0.01;
    // Every option turns the same field away for its value: the field's
    // value is wrong, and all the options' values are the allowed ones.
    const mismatches = perOption.map(tagMismatch);
    if (mismatches.length > 1 && mismatches.every((error) => error && error.instancePath === mismatches[0].instancePath)) {
      const allowed = [...new Set(mismatches.flatMap((error) => (error.keyword === "const" ? [error.params.allowedValue] : error.params.allowedValues || [])))];
      const merged = { ...mismatches[0], keyword: "enum", params: { allowedValues: allowed }, schema: allowed };
      const already = new Set(kept.map(signature));
      if (!already.has(signature(merged))) kept.push(merged);
      continue;
    }
    let bestIndex = 0;
    perOption.forEach((candidate, index) => {
      if (weight(candidate, index) < weight(perOption[bestIndex], bestIndex)) bestIndex = index;
    });
    // A field the chosen option does not define but another option does:
    // the value mixes two options, which is the thing to say.
    const best = perOption[bestIndex].map((error) => (error.keyword === "additionalProperties" && error.instancePath === failure.instancePath
      && considered.some((option, index) => index !== bestIndex && option?.properties && error.params.additionalProperty in option.properties)
      ? { ...error, params: { ...error.params, otherOption: true } }
      : error));
    const already = new Set(kept.map(signature));
    kept.push(...best.filter((error) => !already.has(signature(error))));
  }
  return kept;
}

// Problems with an example against a schema, as sentences.
// kind: "request", "response", "error response" or "value".
// Required fields at the top level are left to the caller, which reports
// them in its own words; responses do not report missing required fields
// here (a spec example may leave them out; the caller warns).
export function schemaProblems(spec, value, schema, kind, prefix = "") {
  if (value === undefined || !schema) {
    return [];
  }
  const validate = validatorFor(spec, schema, kind);
  if (typeof validate !== "function") {
    const what = kind === "value" ? "the value" : `the ${kind} example`;
    return [`${what} could not be checked: the spec's schema for it does not compile (${validate?.failure || "unknown error"})`];
  }
  if (validate(value)) {
    return [];
  }
  const messages = [];
  const reportable = (error) => !(error.keyword === "required" && (kind !== "request" || error.instancePath === ""));
  for (const error of bestOptionErrors(validate.errors || [], reportable, contextFor(spec).ajv)) {
    if (depthOf(error.instancePath) >= MAX_CHECK_DEPTH) continue;
    if (error.keyword === "required" && (kind !== "request" || error.instancePath === "")) continue;
    const message = describe(error, kind, prefix);
    if (message) messages.push(message);
  }
  return [...new Set(messages)];
}

// A single value against a schema, as the phrase after "header 'X' ..." or
// "path parameter 'id' ...": "is 'abc', which is not a valid uuid".
export function valueProblem(spec, value, schema) {
  const [first] = schemaProblems(spec, value, schema, "value");
  return first ? first.replace(/^(?:the value example|value example field '[^']*')\s*/, "") : null;
}

// Whether a string is a valid instance of a format, by ajv-formats.
const formatAjv = newAjv({ openapi: "3.1.0" });
export function formatAccepts(format, value) {
  return formatAjv.validate({ type: "string", format }, value);
}
