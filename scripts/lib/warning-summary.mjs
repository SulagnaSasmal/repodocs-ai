// A count of each type of warning, shown above a long list so a reader sees
// what the warnings are about before reading them one by one.
const TYPES = [
  [/the request example URL still has placeholder\(s\)/, "request URL with a placeholder such as {id}: add an example for the parameter to the spec"],
  [/example value\(s\) are the placeholder "value"/, "example with the placeholder \"value\": add an example for the field to the spec"],
  [/example value\(s\) look like filler/, "example with a filler value such as \"string\""],
  [/'Needs SME input' label\(s\)/, "page with 'Needs SME input': an expert fills it in"],
  [/owner is 'unassigned'/, "no owner set: generate with --owner"],
  [/owner '.*' is not listed in/, "owner missing from the owners registry: add it there"],
  [/response example leaves out/, "response example without a field the spec requires"],
  [/: names [A-Z]+ /, "text that names an endpoint the spec does not have"],
  [/is missing from the Error Codes table/, "error response missing from the Error Codes table"],
  [/loads from another site/, "image loaded from another site"],
  [/missing (?:required )?section|has no '## /, "missing section"],
  [/contradicts itself/, "contradiction inside the spec"]
];
const LONG_LIST = 10;

export function warningSummary(warnings) {
  if (warnings.length <= LONG_LIST) return "";
  const counts = new Map();
  for (const warning of warnings) {
    const label = TYPES.find(([pattern]) => pattern.test(warning))?.[1] || "other";
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  const rows = [...counts].sort(([a, countA], [b, countB]) => (a === "other") - (b === "other") || countB - countA);
  const width = String(Math.max(...counts.values())).length;
  return `Warnings by type:\n\n${rows.map(([label, count]) => `  ${String(count).padStart(width)}  ${label}`).join("\n")}\n\nEvery warning:\n\n`;
}
