#!/usr/bin/env node
"use strict";
const fs = require("fs");

const HELP = `envcheck - compare .env with .env.example

Usage: envcheck [options]

Options:
  --env <file>       File to check (default: .env)
  --example <file>   Reference file (default: .env.example)
  --strict           Treat variables missing from the example as errors
  --json             Print the result as JSON
  -h, --help         Show this help

Exit codes: 0 = ok, 1 = problems found, 2 = usage or file error`;

function parseEnv(text) {
  const vars = new Map();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    else value = value.replace(/\s+#.*$/, "");
    vars.set(m[1], value);
  }
  return vars;
}

function compare(example, env) {
  const missing = [],
    empty = [],
    extra = [];
  for (const key of example.keys()) {
    if (!env.has(key)) missing.push(key);
    else if (env.get(key) === "") empty.push(key);
  }
  for (const key of env.keys()) if (!example.has(key)) extra.push(key);
  return { missing, empty, extra };
}

function parseArgs(argv) {
  const opts = {
    env: ".env",
    example: ".env.example",
    strict: false,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--env" || a === "--example") {
      if (!argv[i + 1]) throw new Error(`${a} needs a file path`);
      opts[a.slice(2)] = argv[++i];
    } else if (a === "--strict") opts.strict = true;
    else if (a === "--json") opts.json = true;
    else if (a === "-h" || a === "--help") opts.help = true;
    else throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function readFile(path, label) {
  try {
    return fs.readFileSync(path, "utf8");
  } catch (e) {
    throw new Error(
      `Cannot read ${label} file "${path}": ${e.code === "ENOENT" ? "file not found" : e.message}`,
    );
  }
}

function main(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    console.error(e.message + "\n\n" + HELP);
    return 2;
  }
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  let example, env;
  try {
    example = parseEnv(readFile(opts.example, "example"));
    env = parseEnv(readFile(opts.env, "env"));
  } catch (e) {
    console.error(e.message);
    return 2;
  }

  const result = compare(example, env);
  const failed =
    result.missing.length > 0 ||
    result.empty.length > 0 ||
    (opts.strict && result.extra.length > 0);

  if (opts.json) {
    console.log(JSON.stringify({ ok: !failed, ...result }, null, 2));
  } else {
    for (const k of result.missing)
      console.log(`MISSING  ${k}  (in ${opts.example}, not in ${opts.env})`);
    for (const k of result.empty)
      console.log(`EMPTY    ${k}  (set but has no value)`);
    for (const k of result.extra)
      console.log(
        `${opts.strict ? "EXTRA   " : "extra   "} ${k}  (in ${opts.env}, not documented in ${opts.example})`,
      );
    console.log(failed ? "\nFAIL" : `OK: ${example.size} variables checked`);
  }
  return failed ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { parseEnv, compare, main };
