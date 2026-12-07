// Shared rules for example values against an OpenAPI schema.
//
// Checking is done by Ajv, the standard JSON Schema validator (see
// schema-check.mjs); this module builds example values and corrects a spec's
// own examples where Ajv finds they break its schema. The generator and the
// OpenAPI check both use it, so a generated doc never fails the check for a
// rule the generator did not know about.

// How deep examples are built and checked. Both use the same limit, so a
// value the generator stops building at is never checked as if complete
// (recursive schemas would otherwise always fail).
export const MAX_EXAMPLE_DEPTH = 10;

import { formatAccepts, schemaProblems, valueProblem } from "./schema-check.mjs";

// Follows $ref (with OpenAPI 3.1 sibling keywords applied on top) and merges
// allOf, so properties and required fields from every part are kept.
// Results are kept per spec, so the same schema always resolves to the same
// object: the compiled-validator cache in schema-check.mjs is keyed on it.
const resolvedCache = new WeakMap();
export function resolveSchema(spec, schema, depth = 0) {
  if (!schema || typeof schema !== "object" || !spec || typeof spec !== "object") {
    return resolveUncached(spec, schema, depth);
  }
  let perSpec = resolvedCache.get(spec);
  if (!perSpec) {
    perSpec = new WeakMap();
    resolvedCache.set(spec, perSpec);
  }
  if (!perSpec.has(schema)) {
    perSpec.set(schema, resolveUncached(spec, schema, depth));
  }
  return perSpec.get(schema);
}

function resolveUncached(spec, schema, depth = 0) {
  let resolved = schema;
  while (resolved && typeof resolved === "object" && typeof resolved.$ref === "string" && resolved.$ref.startsWith("#/") && depth < 20) {
    const { $ref, ...siblings } = resolved;
    const target = $ref.slice(2).split("/").map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~")).reduce((current, segment) => current?.[segment], spec);
    resolved = target && Object.keys(siblings).length > 0 ? { ...target, ...siblings } : target;
    depth += 1;
  }
  if (!resolved || typeof resolved !== "object" || !Array.isArray(resolved.allOf) || resolved.allOf.length === 0 || depth > 20) {
    return resolved && typeof resolved === "object" ? resolved : null;
  }
  const merged = { ...resolved, properties: { ...(resolved.properties || {}) }, required: [...(resolved.required || [])] };
  delete merged.allOf;
  for (const part of resolved.allOf) {
    const candidate = resolveSchema(spec, part, depth + 1) || {};
    for (const [name, propertySchema] of Object.entries(candidate.properties || {})) {
      // Both parts constrain a property both define: a later part's keywords
      // apply on top of an earlier part's (Cloudflare narrows id to
      // { type: string } after a part that gives its pattern and example).
      merged.properties[name] = name in merged.properties ? layered(spec, merged.properties[name], propertySchema, depth) : propertySchema;
    }
    merged.required.push(...(candidate.required || []));
    // Both parts list values: only those in both are allowed (Cloudflare:
    // type is every app type, then narrowed to end_user).
    if (Array.isArray(merged.enum) && Array.isArray(candidate.enum)) {
      const both = merged.enum.filter((value) => candidate.enum.some((other) => JSON.stringify(other) === JSON.stringify(value)));
      merged.enum = both.length > 0 ? both : candidate.enum;
    }
    for (const key of ["type", "description", "format", "enum", "const", "pattern", "minLength", "maxLength", "minimum", "maximum", "items", "nullable", "readOnly", "writeOnly", "additionalProperties", "oneOf", "anyOf"]) {
      if (merged[key] === undefined && candidate[key] !== undefined) {
        merged[key] = candidate[key];
      }
    }
  }
  merged.required = [...new Set(merged.required)];
  // A type that contradicts every allOf part's type (Cloudflare: errors is
  // { type: object, allOf: [an array schema] }): the parts win, as in the
  // validator (schema-check.mjs).
  if (resolved.type !== undefined) {
    const own = [].concat(resolved.type);
    const partTypes = resolved.allOf.map((part) => resolveSchema(spec, part, depth + 1)).filter((part) => part?.type !== undefined);
    const fromParts = partTypes.length > 0 ? [].concat(partTypes[partTypes.length - 1].type) : [];
    if (fromParts.length > 0 && !own.some((type) => fromParts.includes(type) || (type === "integer" && fromParts.includes("number")) || (type === "number" && fromParts.includes("integer")))) {
      merged.type = partTypes[partTypes.length - 1].type;
      if (partTypes[partTypes.length - 1].items) merged.items = partTypes[partTypes.length - 1].items;
    }
  }
  if (!merged.type && Object.keys(merged.properties).length > 0) {
    merged.type = "object";
  }
  return merged;
}

// One property's schema from two allOf parts: the later part's keywords on
// top of the earlier part's, as the validator merges them (schema-check.mjs).
function layered(spec, earlier, later, depth = 0) {
  const under = resolveSchema(spec, earlier, depth + 1);
  const over = resolveSchema(spec, later, depth + 1);
  if (!under || !over || under === over) return over || under || later;
  // A later part that lists the values itself, or gives a type the earlier
  // part rules out, replaces it (Cloudflare: result is { enum: [null] } in a
  // failure envelope, after an object in the success one).
  if (over.enum !== undefined || over.const !== undefined) return over;
  // An enum's values decide its types ({ type: object, enum: [null] } is null).
  const underTypes = Array.isArray(under.enum) ? [...new Set(under.enum.map((value) => jsonType(value)))] : [].concat(under.type || []);
  const overTypes = [].concat(over.type || []);
  const compatible = (type) => underTypes.includes(type) || (type === "integer" && underTypes.includes("number")) || (type === "number" && underTypes.includes("integer"));
  if (underTypes.length > 0 && overTypes.length > 0 && !overTypes.some(compatible)) return over;
  const result = { ...under, ...over };
  // A choice in the later part keeps only the options the earlier part's type
  // allows (Cloudflare: result is an array, then "object or array").
  if (underTypes.length > 0 && overTypes.length === 0) {
    for (const key of ["oneOf", "anyOf"]) {
      if (!Array.isArray(over[key])) continue;
      const fits = over[key].filter((option) => {
        const types = [].concat(resolveSchema(spec, option, depth + 1)?.type || []);
        return types.length === 0 || types.some(compatible);
      });
      // The earlier part's own constraints still hold for each option (a
      // date-time format, then "a string or a date-time string").
      const kept = Object.fromEntries(["format", "pattern", "enum", "const", "minLength", "maxLength", "minimum", "maximum"].filter((name) => under[name] !== undefined).map((name) => [name, under[name]]));
      const narrowed = (option) => {
        const own = resolveSchema(spec, option, depth + 1) || {};
        const combined = { ...kept, ...own };
        if (Array.isArray(kept.enum) && Array.isArray(own.enum)) {
          const both = own.enum.filter((value) => kept.enum.some((other) => JSON.stringify(other) === JSON.stringify(value)));
          combined.enum = both.length > 0 ? both : own.enum;
        }
        return combined;
      };
      if (fits.length > 0) result[key] = Object.keys(kept).length > 0 ? fits.map(narrowed) : fits;
    }
  }
  // A type of its own settles a choice the earlier part left open.
  if (overTypes.length > 0 || over.oneOf || over.anyOf) {
    if (!over.oneOf) delete result.oneOf;
    if (!over.anyOf) delete result.anyOf;
  }
  if (under.properties && over.properties) result.properties = { ...under.properties, ...over.properties };
  if (under.required || over.required) result.required = [...new Set([...(under.required || []), ...(over.required || [])])];
  return result;
}

// The maxProperties limits on a schema and its allOf parts. A limit on the
// schema itself counts every property (names: null); one on a part counts the
// names that part declares.
function propertyLimits(spec, schema, depth = 0, whole = true) {
  let node = schema;
  for (let hops = 0; node && typeof node.$ref === "string" && node.$ref.startsWith("#/") && hops < 20; hops += 1) {
    node = node.$ref.slice(2).split("/").map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~")).reduce((current, segment) => current?.[segment], spec);
  }
  if (!node || typeof node !== "object" || depth > 6) return [];
  const limits = [];
  if (typeof node.maxProperties === "number") {
    limits.push({ names: whole ? null : new Set(Object.keys(node.properties || {})), max: node.maxProperties });
  }
  for (const part of Array.isArray(node.allOf) ? node.allOf : []) limits.push(...propertyLimits(spec, part, depth + 1, false));
  return limits;
}

// The shapes a schema allows: each oneOf/anyOf option, flattened, or itself.
// Results are kept per spec and schema, so the same shape objects come back
// each time and the compiled validators in schema-check.mjs are reused.
const shapeCache = new WeakMap();
export function expandShapes(spec, schema, depth = 0) {
  if (depth > 0 || !spec || typeof spec !== "object" || !schema || typeof schema !== "object") {
    return expandUncached(spec, schema, depth);
  }
  let perSpec = shapeCache.get(spec);
  if (!perSpec) {
    perSpec = new WeakMap();
    shapeCache.set(spec, perSpec);
  }
  if (!perSpec.has(schema)) perSpec.set(schema, expandUncached(spec, schema, depth));
  return perSpec.get(schema);
}

function expandUncached(spec, schema, depth = 0) {
  const resolved = resolveSchema(spec, schema);
  if (!resolved || depth > 6) {
    return [];
  }
  const variants = resolved.oneOf || resolved.anyOf;
  if (Array.isArray(variants) && variants.length > 0) {
    const expanded = variants.flatMap((variant) => expandUncached(spec, variant, depth + 1));
    if (!resolved.properties || Object.keys(resolved.properties).length === 0) {
      return expanded;
    }
    // Base properties beside the choice (allOf [base, oneOf [...]], or
    // properties next to a oneOf): each shape is the base plus the fields
    // one option adds. A field both define keeps the base's schema, which is
    // the one a Request Body table documents; an option that narrows it (a
    // smaller enum, say) is still checked against the full schema by Ajv.
    const { oneOf, anyOf, ...base } = resolved;
    return expanded.map((variant) => ({
      ...variant,
      ...base,
      type: base.type || variant.type,
      properties: { ...(variant.properties || {}), ...(base.properties || {}) },
      required: [...new Set([...(base.required || []), ...(variant.required || [])])]
    }));
  }
  return [resolved];
}

// The JSON type of a value, in schema terms.
export function jsonType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
  return typeof value;
}

export function shapeTypes(shape) {
  const types = [].concat(shape?.type || []);
  if (types.length === 0 && shape?.properties && Object.keys(shape.properties).length > 0) {
    return ["object"];
  }
  return types;
}

// null fits a shape only when the shape says so (nullable, a "null" type, a
// null in its enum) or when the shape says nothing about the value at all.
export function allowsNull(shape) {
  if (!shape) return true;
  if (shape.nullable === true || [].concat(shape.type || []).includes("null")) return true;
  if (Array.isArray(shape.enum)) return shape.enum.includes(null);
  if (shape.const !== undefined) return shape.const === null;
  return shapeTypes(shape).length === 0;
}

function typeFits(actual, types) {
  return types.length === 0 || types.includes(actual) || (actual === "integer" && types.includes("number"));
}

// Whether a string is valid for a format (date and date-time as RFC 3339), by ajv-formats.
export function formatValid(value, format) {
  return formatAccepts(format, value);
}

const patternCache = new Map();

// A spec pattern as a JavaScript RegExp, or null when it does not compile.
export function compilePattern(pattern) {
  if (typeof pattern !== "string" || pattern.length > 2000) {
    return null;
  }
  if (!patternCache.has(pattern)) {
    let compiled = null;
    for (const flags of ["u", ""]) {
      try {
        compiled = new RegExp(pattern, flags);
        break;
      } catch {
        // try without the unicode flag
      }
    }
    patternCache.set(pattern, compiled);
  }
  return patternCache.get(pattern);
}

// A value outside the schema's range, length, format or pattern, as a
// phrase ("is 'abc', which is not a valid uuid"), checked by Ajv.
const ownConstraints = new WeakMap();
export function constraintProblem(value, shape, spec = {}) {
  if (!shape) return null;
  // Only the value's own constraints: nested fields are checked elsewhere.
  if (!ownConstraints.has(shape)) {
    const { properties, items, required, additionalProperties, oneOf, anyOf, allOf, not, ...own } = shape;
    ownConstraints.set(shape, own);
  }
  return valueProblem(spec, value, ownConstraints.get(shape));
}

// Problems with a JSON example against a schema, at every depth, as
// messages, checked by Ajv (see schema-check.mjs). kind is "request",
// "response" or "error response": requests may not send readOnly fields and
// responses may not show writeOnly ones. For oneOf/anyOf the example must fit
// one option on its own.
export function valueProblems(spec, value, schemas, kind, label = "") {
  let best = null;
  for (const schema of [].concat(schemas).filter(Boolean)) {
    const problems = schemaProblems(spec, value, schema, kind, label);
    if (problems.length === 0) return [];
    if (!best || problems.length < best.length) best = problems;
  }
  return best || [];
}

// A string that matches a regular expression, built from the pattern itself.
// Supports the parts specs use: literals, escapes, classes, groups,
// alternation (the first branch) and quantifiers. Returns null when the
// result does not match, so the caller can fall back.
export function samplePattern(pattern) {
  const regex = compilePattern(pattern);
  if (!regex) {
    return null;
  }
  let index = 0;
  const source = pattern;
  const escapeSample = (character) => ({ d: "1", w: "a", s: " ", D: "a", W: "-", S: "a", b: "", B: "" }[character] ?? character);
  function parseClass() {
    // index is just past "["
    const negated = source[index] === "^";
    if (negated) index += 1;
    const members = [];
    let first = true;
    while (index < source.length && (source[index] !== "]" || first)) {
      first = false;
      let character = source[index];
      if (character === "\\") {
        index += 1;
        const escaped = source[index];
        members.push({ escaped });
        index += 1;
        continue;
      }
      if (source[index + 1] === "-" && source[index + 2] && source[index + 2] !== "]") {
        members.push({ from: character, to: source[index + 2] });
        index += 3;
        continue;
      }
      members.push({ char: character });
      index += 1;
    }
    index += 1; // "]"
    const matches = (candidate) => members.some((member) => {
      if (member.char !== undefined) return member.char === candidate;
      if (member.from !== undefined) return candidate >= member.from && candidate <= member.to;
      const map = { d: /\d/, w: /\w/, s: /\s/, D: /\D/, W: /\W/, S: /\S/ };
      return map[member.escaped] ? map[member.escaped].test(candidate) : member.escaped === candidate;
    });
    if (negated) {
      return [..."a1A-_ x"].find((candidate) => !matches(candidate)) ?? "a";
    }
    const firstMember = members[0];
    if (!firstMember) return "";
    if (firstMember.char !== undefined) return firstMember.char;
    if (firstMember.from !== undefined) return firstMember.from;
    return escapeSample(firstMember.escaped);
  }
  function parseSequence() {
    let out = "";
    while (index < source.length && source[index] !== "|" && source[index] !== ")") {
      let atom = "";
      const character = source[index];
      if (character === "(") {
        index += 1;
        if (source[index] === "?") {
          // (?:...), (?=...), (?!...), (?<name>...)
          index += 1;
          if (source[index] === "<" && source[index + 1] !== "=" && source[index + 1] !== "!") {
            while (index < source.length && source[index] !== ">") index += 1;
            index += 1;
          } else {
            const lookaround = source[index] === "=" || source[index] === "!" || source[index] === "<";
            index += source[index] === "<" ? 2 : 1;
            if (lookaround) {
              parseAlternation();
              index += 1;
              continue;
            }
          }
        }
        atom = parseAlternation();
        index += 1; // ")"
      } else if (character === "[") {
        index += 1;
        atom = parseClass();
      } else if (character === "\\") {
        index += 1;
        atom = escapeSample(source[index]);
        index += 1;
      } else if (character === "^" || character === "$") {
        index += 1;
        continue;
      } else if (character === ".") {
        atom = "a";
        index += 1;
      } else {
        atom = character;
        index += 1;
      }
      let times = 1;
      const quantifier = source[index];
      if (quantifier === "?" || quantifier === "*" || quantifier === "+") {
        index += 1;
      } else if (quantifier === "{") {
        const match = /^\{(\d+)(?:,(\d*))?\}/.exec(source.slice(index));
        if (match) {
          times = Math.max(1, Number(match[1]));
          index += match[0].length;
        }
      }
      if (source[index] === "?") index += 1; // lazy
      out += atom.repeat(Math.min(times, 256));
    }
    return out;
  }
  function parseAlternation() {
    const first = parseSequence();
    let depthCount = 0;
    // Skip the other branches.
    while (index < source.length) {
      const character = source[index];
      if (character === "\\") { index += 2; continue; }
      if (character === "[") {
        index += 1;
        while (index < source.length && source[index] !== "]") index += source[index] === "\\" ? 2 : 1;
        index += 1;
        continue;
      }
      if (character === "(") depthCount += 1;
      if (character === ")") {
        if (depthCount === 0) break;
        depthCount -= 1;
      }
      index += 1;
    }
    return first;
  }
  try {
    const sample = parseAlternation();
    return regex.test(sample) ? sample : null;
  } catch {
    return null;
  }
}

const formatExamples = {
  date: "2026-01-01",
  "date-time": "2026-01-01T00:00:00Z",
  time: "12:00:00Z",
  email: "user@example.com",
  "idn-email": "user@example.com",
  uuid: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  uri: "https://example.com",
  url: "https://example.com",
  "uri-reference": "https://example.com",
  hostname: "example.com",
  ipv4: "192.0.2.1",
  ipv6: "2001:db8::1",
  byte: "U3dhZ2dlciByb2Nrcw=="
};

// mode "request" leaves out readOnly properties (the server sets them);
// mode "response" leaves out writeOnly properties (the server never returns them).
export function includeProperty(spec, propertySchema, mode) {
  const resolved = resolveSchema(spec, propertySchema);
  if (mode === "request" && resolved?.readOnly) return false;
  if (mode === "response" && resolved?.writeOnly) return false;
  return true;
}

const modeKind = (mode) => (mode === "request" ? "request" : mode === "response" ? "response" : "value");

function stringFor(shape) {
  const minLength = typeof shape.minLength === "number" ? shape.minLength : 0;
  const maxLength = typeof shape.maxLength === "number" ? shape.maxLength : Infinity;
  if (shape.format && formatExamples[shape.format]) {
    const candidate = formatExamples[shape.format];
    if (candidate.length >= minLength && candidate.length <= maxLength) {
      return candidate;
    }
  }
  if (shape.pattern) {
    const sample = samplePattern(shape.pattern);
    if (sample !== null && sample.length >= minLength && sample.length <= maxLength) {
      return sample;
    }
  }
  let text = "value";
  if (text.length < minLength) text = text.padEnd(minLength, "x");
  if (text.length > maxLength) text = text.slice(0, Math.max(maxLength, 0));
  return text;
}

function numberFor(shape, integer) {
  let low = -Infinity;
  let high = Infinity;
  if (typeof shape.minimum === "number") low = shape.exclusiveMinimum === true ? shape.minimum + (integer ? 1 : 0.5) : shape.minimum;
  if (typeof shape.exclusiveMinimum === "number") low = Math.max(low, shape.exclusiveMinimum + (integer ? 1 : 0.5));
  if (typeof shape.maximum === "number") high = shape.exclusiveMaximum === true ? shape.maximum - (integer ? 1 : 0.5) : shape.maximum;
  if (typeof shape.exclusiveMaximum === "number") high = Math.min(high, shape.exclusiveMaximum - (integer ? 1 : 0.5));
  let number = Math.min(Math.max(1, low), high);
  if (integer) number = Math.ceil(number);
  if (typeof shape.multipleOf === "number" && shape.multipleOf > 0) {
    number = Math.ceil(number / shape.multipleOf) * shape.multipleOf;
  }
  return Number.isFinite(number) ? number : 1;
}

// An example value for a schema that passes valueProblems. The spec's own
// example, examples, default, const and enum are used when they fit; a value
// that breaks the schema (such as "paymentCurrency" for a three-letter code)
// is passed over for one built from the type and its constraints.
//
// When changes is an array, every spec value that had to be converted or
// replaced is recorded there with its path, so the doc can say so.
// An example is for reading. Below the first levels, and once an example
// has grown large (Stripe's expandable objects nest dozens of objects with
// dozens of fields each), objects show their required fields only, so one
// doc does not run to hundreds of kilobytes.
const FULL_OBJECT_DEPTH = 3;
const EXAMPLE_VALUE_BUDGET = 300;
let exampleValues = 0;

export function exampleFor(spec, schema, mode = "any", depth = 0, path = "", changes = null) {
  if (depth === 0) exampleValues = 0;
  exampleValues += 1;
  const resolved = resolveSchema(spec, schema);
  if (!resolved) {
    return "value";
  }
  if (depth >= MAX_EXAMPLE_DEPTH) {
    // Deep enough: the smallest value of the right kind (a recursive schema has no end).
    const type = shapeTypes(expandShapes(spec, resolved)[0] || resolved).find((candidate) => candidate !== "null");
    return { object: {}, array: [], integer: 1, number: 1, boolean: true }[type] ?? (allowsNull(resolved) && !type ? null : "value");
  }
  const kind = modeKind(mode);
  const label = path || "(the whole example)";
  const types = shapeTypes(resolved).filter((type) => type !== "null");
  const provided = [resolved.example, Array.isArray(resolved.examples) ? resolved.examples[0] : undefined];
  const candidates = [...provided, resolved.default, resolved.const, Array.isArray(resolved.enum) ? resolved.enum[0] : undefined];
  for (const [index, candidate] of candidates.entries()) {
    if (candidate === undefined) continue;
    const fromSpecExample = index < provided.length;
    if (candidate !== null && typeof candidate === "object") {
      // An object or array example is kept and corrected where it breaks the
      // schema, provided it is the right kind of value at all.
      if (typeFits(jsonType(candidate), types)) {
        return conformValue(spec, structuredClone(candidate), resolved, mode, depth + 1, path, changes || []).value;
      }
      if (fromSpecExample) changes?.push({ path: label, action: "replaced", reason: `was ${/^[aeiou]/.test(jsonType(candidate)) ? "an" : "a"} ${jsonType(candidate)}; the schema says ${types.join(" or ")}` });
      continue;
    }
    const problems = valueProblems(spec, candidate, [resolved], kind);
    if (problems.length === 0) {
      return candidate;
    }
    if (fromSpecExample) {
      const converted = types.length > 0 && !typeFits(jsonType(candidate), types) ? convert(candidate, types) : undefined;
      if (converted !== undefined && valueProblems(spec, converted, [resolved], kind).length === 0) {
        changes?.push({ path: label, action: "converted", reason: `was ${/^[aeiou]/.test(jsonType(candidate)) ? "an" : "a"} ${jsonType(candidate)}; the schema says ${types.join(" or ")}` });
        return converted;
      }
      changes?.push({ path: label, action: "replaced", reason: problems[0].replace(/^(?:the \S+ example|\S+ example field '[^']*')\s*/, "") });
    }
  }

  // The first option of a oneOf/anyOf, at the same depth: choosing an
  // option is not a level of nesting.
  // With base properties beside the choice, the first shape is the base plus
  // the first option's fields, so the option's required fields are shown.
  const variants = resolved.oneOf || resolved.anyOf;
  if (Array.isArray(variants) && variants.length > 0) {
    const first = expandShapes(spec, resolved)[0];
    if (first && first !== resolved && !(first.oneOf || first.anyOf)) {
      // A field the base and the option both define takes the option's
      // narrower keywords (an enum or pattern the base leaves open), so the
      // example fits the option it shows.
      const option = expandShapes(spec, variants[0])[0];
      if (option?.properties && resolved.properties) {
        const properties = { ...first.properties };
        for (const name of Object.keys(resolved.properties)) {
          if (name in option.properties) properties[name] = layered(spec, option.properties[name], resolved.properties[name], depth);
        }
        return exampleFor(spec, { ...first, properties }, mode, depth, path, changes);
      }
      return exampleFor(spec, first, mode, depth, path, changes);
    }
    return exampleFor(spec, variants[0], mode, depth + 1, path, changes);
  }

  const allTypes = shapeTypes(resolved);
  const type = allTypes.find((candidate) => candidate !== "null") || (allTypes.includes("null") ? "null" : undefined);
  switch (type) {
    case "null":
      return null;
    case "object": {
      const payload = {};
      const required = new Set(resolved.required || []);
      const brief = depth >= FULL_OBJECT_DEPTH || exampleValues > EXAMPLE_VALUE_BUDGET;
      // A required name the spec does not define gets a visible placeholder.
      for (const name of required) {
        if (!(name in (resolved.properties || {}))) payload[name] = `<${name}>`;
      }
      for (const [name, propertySchema] of Object.entries(resolved.properties || {})) {
        if (brief && !required.has(name)) continue;
        if (includeProperty(spec, propertySchema, mode)) {
          payload[name] = exampleFor(spec, propertySchema, mode, depth + 1, path ? `${path}.${name}` : name, changes);
        }
      }
      // minProperties on a map with no named fields to fill it: sample keys.
      if (typeof resolved.minProperties === "number" && Object.keys(payload).length < resolved.minProperties) {
        // Named fields first (a brief example may have left them out), then
        // sample keys where other keys are allowed.
        for (const [name, propertySchema] of Object.entries(resolved.properties || {})) {
          if (Object.keys(payload).length >= resolved.minProperties) break;
          if (name in payload || !includeProperty(spec, propertySchema, mode)) continue;
          payload[name] = exampleFor(spec, propertySchema, mode, depth + 1, path ? `${path}.${name}` : name, changes);
        }
        const extra = resolved.additionalProperties;
        for (let index = 1; extra !== false && Object.keys(payload).length < resolved.minProperties && index <= 5; index += 1) {
          const name = index === 1 ? "key" : `key${index}`;
          if (name in payload) continue;
          payload[name] = extra && typeof extra === "object" ? exampleFor(spec, extra, mode, depth + 1, path ? `${path}.${name}` : name, changes) : "value";
        }
      }
      // not: { required: [a, b] } rules out sending a and b together
      // (Cloudflare: unit or standalone, not both): drop an optional one.
      const ruledOut = Array.isArray(resolved.not?.required) ? resolved.not.required : null;
      if (ruledOut && ruledOut.length > 0 && ruledOut.every((name) => name in payload)) {
        const drop = [...ruledOut].reverse().find((name) => !required.has(name));
        if (drop) delete payload[drop];
      }
      // maxProperties, on the schema or on an allOf part (Cloudflare: one
      // interrupt of three, plus the fields another part adds): optional
      // fields go, last first, until the count fits.
      for (const { names, max } of propertyLimits(spec, schema)) {
        const counted = Object.keys(payload).filter((name) => !names || names.has(name));
        for (const name of counted.reverse()) {
          if (counted.length <= max) break;
          if (required.has(name)) continue;
          delete payload[name];
          counted.splice(counted.indexOf(name), 1);
        }
      }
      return payload;
    }
    case "array": {
      // One item to show the shape, more if minItems asks, none if maxItems is 0.
      const count = Math.min(Math.max(1, typeof resolved.minItems === "number" ? resolved.minItems : 1), typeof resolved.maxItems === "number" ? resolved.maxItems : Infinity);
      return Array.from({ length: Math.min(count, 5) }, (_, item) => exampleFor(spec, resolved.items, mode, depth + 1, `${path}[]`, item === 0 ? changes : null));
    }
    case "integer":
      return numberFor(resolved, true);
    case "number":
      return numberFor(resolved, false);
    case "boolean":
      return true;
    default:
      return stringFor(resolved);
  }
}

// A value converted to the schema's type when the conversion is exact:
// "12" to 12, 12 to "12", "true" to true.
function convert(value, types) {
  if (typeof value === "string") {
    if (types.includes("integer") && /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value))) return Number(value);
    if (types.includes("number") && /^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
    if (types.includes("boolean") && (value === "true" || value === "false")) return value === "true";
  }
  if ((typeof value === "number" || typeof value === "boolean") && types.includes("string")) {
    return String(value);
  }
  return undefined;
}

// Brings an example in line with its schema, at every depth, and lists what
// changed so the doc can say so. Fields the schema does not define are
// removed, readOnly fields leave requests and writeOnly fields leave
// responses, values of the wrong type are converted when that is exact and
// replaced when not, values outside an enum, range, length, format or pattern
// are replaced, and required fields are added.
export function conformValue(spec, value, schema, mode = "any", depth = 0, path = "", changes = []) {
  const kind = modeKind(mode);
  const shapes = expandShapes(spec, schema);
  if (shapes.length === 0 || depth >= MAX_EXAMPLE_DEPTH) {
    return { value, changes };
  }
  // A request object must also carry its required fields, which the
  // problems list leaves to the caller at the value's own level (Cloudflare's
  // PATCH example sends an env var without its required type).
  const lacksRequired = (shape) => kind === "request" && value && typeof value === "object" && !Array.isArray(value)
    && (shape.required || []).some((key) => !(key in value) && shape.properties?.[key] && includeProperty(spec, shape.properties[key], mode));
  if (valueProblems(spec, value, shapes, kind).length === 0 && !shapes.every(lacksRequired)) {
    return { value, changes };
  }
  // The option the value already fits best.
  const fit = (shape) => {
    const problems = valueProblems(spec, value, [shape], kind).length;
    const overlap = value && typeof value === "object" && !Array.isArray(value) ? Object.keys(value).filter((key) => key in (shape.properties || {})).length : 0;
    return problems - overlap * 0.5;
  };
  const shape = shapes.reduce((winner, candidate) => (fit(candidate) < fit(winner) ? candidate : winner), shapes[0]);
  const label = path || "(the whole example)";
  const replace = (reason) => {
    changes.push({ path: label, action: "replaced", reason });
    return { value: exampleFor(spec, shape, mode, depth + 1), changes };
  };

  if (value === null) {
    return allowsNull(shape) ? { value, changes } : replace("was null, which the schema does not allow");
  }
  const types = shapeTypes(shape).filter((type) => type !== "null");
  let current = value;
  if (types.length > 0 && !typeFits(jsonType(current), types)) {
    const converted = convert(current, types);
    if (converted === undefined || valueProblems(spec, converted, [shape], kind).length > 0) {
      return replace(`was ${/^[aeiou]/.test(jsonType(current)) ? "an" : "a"} ${jsonType(current)}; the schema says ${types.join(" or ")}`);
    }
    changes.push({ path: label, action: "converted", reason: `was ${/^[aeiou]/.test(jsonType(current)) ? "an" : "a"} ${jsonType(current)}; the schema says ${types.join(" or ")}` });
    current = converted;
  }

  if (Array.isArray(current)) {
    const items = current.map((item) => conformValue(spec, item, shape.items, mode, depth + 1, `${path}[]`, changes).value);
    const problem = constraintProblem(items, shape, spec);
    return problem ? replace(problem.replace(/^has/, "had")) : { value: items, changes };
  }

  if (typeof current === "object") {
    const properties = shape.properties || {};
    const extraSchema = shape.additionalProperties && typeof shape.additionalProperties === "object" ? shape.additionalProperties : null;
    const open = Boolean(shape.additionalProperties) || Object.keys(properties).length === 0;
    const out = {};
    for (const [key, child] of Object.entries(current)) {
      const childPath = path ? `${path}.${key}` : key;
      if (key in properties) {
        if (!includeProperty(spec, properties[key], mode)) {
          changes.push({ path: childPath, action: "removed", reason: mode === "request" ? "readOnly" : "writeOnly" });
          continue;
        }
        out[key] = conformValue(spec, child, properties[key], mode, depth + 1, childPath, changes).value;
      } else if (extraSchema) {
        out[key] = conformValue(spec, child, extraSchema, mode, depth + 1, childPath, changes).value;
      } else if (open) {
        out[key] = child;
      } else {
        changes.push({ path: childPath, action: "removed", reason: "undefined" });
      }
    }
    for (const key of shape.required || []) {
      if (!(key in out) && properties[key] && includeProperty(spec, properties[key], mode)) {
        out[key] = exampleFor(spec, properties[key], mode, depth + 1);
        changes.push({ path: path ? `${path}.${key}` : key, action: "added", reason: "required" });
      }
    }
    return { value: out, changes };
  }

  // A scalar: allowed values, then range, length, format and pattern.
  if (Array.isArray(shape.enum) && !shape.enum.map(String).includes(String(current))) {
    return replace("is not one of the allowed values");
  }
  const problem = constraintProblem(current, shape, spec);
  if (problem) {
    // A date-time given where the schema says date keeps its date.
    if (shape.format === "date" && typeof current === "string" && formatValid(current.slice(0, 10), "date") && /^\d{4}-\d{2}-\d{2}[Tt ]/.test(current)) {
      changes.push({ path: label, action: "converted", reason: "was a date-time; the schema says date" });
      return { value: current.slice(0, 10), changes };
    }
    return replace(problem);
  }
  return { value: current, changes };
}

// The type a table documents for a schema: OpenAPI 3.1 type arrays
// ([string, "null"]) give their non-null type, with nullability as a separate
// note. The generator and the validator both use this, so they agree.
export function primaryType(resolved) {
  const types = [].concat(resolved?.type || []);
  if (types.length <= 1) return types[0];
  return types.find((candidate) => candidate !== "null") || "null";
}
