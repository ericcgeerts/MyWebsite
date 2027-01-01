#!/usr/bin/env node
/**
 * Push a sanitized /giovanna budget snapshot JSON to the AWS Lambda hook URL.
 *
 * Reads credentials from %USERPROFILE%\.giovanna-budget-hook.json
 * (or fallback %USERPROFILE%\.gemini\config\giovanna-budget-hook.json).
 *
 * Usage:
 *   node infra/giovanna-budget/push.mjs path/to/payload.json
 *   cat payload.json | node infra/giovanna-budget/push.mjs -
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const stripBom = (s) => s.replace(/^\uFEFF/, "");

const candidates = [
  process.env.GIOVANNA_HOOK_CONFIG,
  path.join(os.homedir(), ".giovanna-budget-hook.json"),
  path.join(os.homedir(), ".gemini", "config", "giovanna-budget-hook.json"),
].filter(Boolean);

const cfgPath = candidates.find((p) => fs.existsSync(p));
if (!cfgPath) {
  console.error(`Hook config not found. Checked: ${candidates.join(", ")}`);
  process.exit(1);
}

const { apiUrl, token } = JSON.parse(stripBom(fs.readFileSync(cfgPath, "utf8")));
if (!apiUrl || !token) {
  console.error("Hook config must include apiUrl and token.");
  process.exit(1);
}

const inputArg = process.argv[2] || "-";
const raw = stripBom(
  inputArg === "-"
    ? fs.readFileSync(0, "utf8")
    : fs.readFileSync(inputArg, "utf8")
);

const payload = JSON.parse(raw);

const res = await fetch(apiUrl, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    "x-budget-hook-token": token,
  },
  body: JSON.stringify(payload),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Hook PUT failed (${res.status}): ${text}`);
  process.exit(1);
}

console.log(text);
