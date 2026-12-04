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
    for (const keyword of ["allOf", "oneOf", "anyOf"]) {
      if (Array.isArray(current[keyword])) current[keyword].forEach(visit);
    }
    visit(current.then);
    visit(current.else);
  };
  visit(node);
  return { names, open };
}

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
  for (const [name, value] of Object.entries(node)) {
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
    } else if ((name === "oneOf" || name === "anyOf") && Array.isArray(value)) {
      copy[name] = forContext(value, context, id, seen, optionsArePartial(node, partOfAllOf), spec, inlining);
    } else if (name === "properties" && value && typeof value === "object") {
      // Property names are data, not keywords: copy each property's schema.
      copy.properties = {};
      for (const [property, schema] of Object.entries(value)) {
        copy.properties[property] = forContext(schema, context, id, seen, false, spec, inlining);
      }
    } else {
      copy[name] = forContext(value, context, id, seen, false, spec, inlining);
    }
  }
  // OpenAPI 3.0 nullable with an enum that leaves null out: 3.0.3 reads the
  // enum as excluding null, but the field is nullable on purpose and real
  // APIs (GitHub's, among others) return null there, so null is allowed.
  if (node.nullable === true && Array.isArray(copy.enum) && !copy.enum.includes(null)) {
    copy.enum = [...copy.enum, null];
  }
  const declaresProperties = node.properties && typeof node.properties === "object" && Object.keys(node.properties).length > 0;
  const composed = Boolean(node.allOf) || (declaresProperties && Boolean(node.oneOf || node.anyOf));
  const refToPart = typeof node.$ref === "string" && partComponents(spec).has(node.$ref) && Object.keys(node).length === 1;
  if (!partOfAllOf && node.additionalProperties === undefined && !node.patternProperties && node.unevaluatedProperties === undefined) {
    if (declaresProperties && !composed) {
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
    const removed = Object.entries(node.properties).filter(([, schema]) => schema && schema[hidden] === true).map(([name]) => name);
    if (removed.length > 0) {
      for (const name of removed) {
        copy.properties[name] = { not: {}, [FORBIDDEN]: hidden };
      }
      if (Array.isArray(copy.required)) {
        copy.required = copy.required.filter((name) => !removed.includes(name));
      }
    }
  }
  return copy;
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
  let prepared = forContext(schema, context, state.ids[context], new Map(), false, spec);
  for (let attempt = 0; attempt < 2 && !validate; attempt += 1) {
    try {
      validate = state.ajv.compile(prepared);
    } catch {
      prepared = JSON.parse(JSON.stringify(prepared, (key, value) => (key === "pattern" || key === "patternProperties" ? undefined : value)));
    }
  }
  if (schema && typeof schema === "object") {
    cache.set(schema, validate);
  }
  return validate;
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
    const perOption = options.map((option) => optionErrors(ajv, option, failure.data, failure.instancePath, reportable));
    const produced = new Set(perOption.flat().map(signature));
    // Errors an option produced, under any path.
    const withinChoice = (error) => produced.has(signature(error)) && (error.instancePath === failure.instancePath || error.instancePath.startsWith(`${failure.instancePath}/`));
    kept = kept.filter((error) => !withinChoice(error));
    if (failure.keyword === "oneOf" && failure.params?.passingSchemas) {
      continue; // it fits more than one option: fine for an example
    }
    if (perOption.some((list) => list.length === 0)) {
      continue; // fits an option once nested choices are settled
    }
    const weight = (list) => list.filter(reportable).length;
    const best = perOption.reduce((winner, candidate) => (weight(candidate) < weight(winner) ? candidate : winner));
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
  if (!validate || validate(value)) {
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
