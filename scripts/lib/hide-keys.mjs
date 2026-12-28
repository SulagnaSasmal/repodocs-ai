// Text safe to print: control plane API keys (rdai_...) and any other given
// secrets are replaced, so an error that quotes a server reply shows no key.
export function hideKeys(text, secrets = []) {
  let shown = String(text ?? "");
  for (const secret of secrets) {
    if (secret) shown = shown.replaceAll(secret, "[hidden]");
  }
  return shown.replace(/rdai_[0-9a-z]+/gi, "rdai_[hidden]");
}
