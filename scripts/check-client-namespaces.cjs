#!/usr/bin/env node
/**
 * Guards src/i18n/client-namespaces.ts.
 *
 * Public pages receive only the message namespaces listed there (the full set
 * is ~40% bigger and was shipped on every page). If a public component starts
 * using a namespace that is not listed, its text would render as raw keys
 * ("hero.title") in production with no error. This script fails the build
 * instead. Runs as `prebuild`.
 *
 * "Dashboard" files are the ones under the student/teacher/admin routes and
 * their component folders: those layouts wrap a provider with every message.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DASH = /^src\/app\/\[locale\]\/(student|teacher|admin)\/|^src\/components\/(student|teacher|admin|kids-games)\//;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
  }
  return out;
}

const listFile = fs.readFileSync(path.join(ROOT, "src/i18n/client-namespaces.ts"), "utf8");
const listed = new Set([...listFile.matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1]));

const problems = [];
for (const abs of walk(path.join(ROOT, "src"))) {
  const rel = path.relative(ROOT, abs).split(path.sep).join("/");
  const src = fs.readFileSync(abs, "utf8");
  if (/useTranslations\(\s*\)/.test(src)) problems.push(`${rel}: useTranslations() without a namespace`);
  if (/useTranslations\(\s*[^"'\s)]/.test(src)) problems.push(`${rel}: useTranslations with a non-literal namespace`);
  if (DASH.test(rel)) {
    // Dashboard files must not be imported by public files (checked below).
    continue;
  }
  for (const m of src.matchAll(/useTranslations\(\s*["']([^"']+)["']\s*\)/g)) {
    const ns = m[1].split(".")[0];
    if (!listed.has(ns)) problems.push(`${rel}: namespace "${ns}" is used on a public page but missing from src/i18n/client-namespaces.ts`);
  }
  for (const m of src.matchAll(/from\s+["']@\/(components\/(?:student|teacher|admin|kids-games)\/[^"']*|app\/\[locale\]\/(?:student|teacher|admin)\/[^"']*)["']/g)) {
    problems.push(`${rel}: imports dashboard file @/${m[1]} — it would get only the public messages`);
  }
}

if (problems.length) {
  console.error("check-client-namespaces failed:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(`check-client-namespaces: ok (${listed.size} public namespaces)`);
