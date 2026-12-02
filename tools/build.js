#!/usr/bin/env node
/*
 * OFX build helper (Node.js, no dependencies).
 *
 *   node tools/build.js
 *       Regenerates every components/<name>/<name>.html snippet from tools/webparts.json
 *       (relative paths, works for local preview).
 *
 *   node tools/build.js --sharepoint /sites/ofx/SiteAssets/ofx
 *       Writes a deploy-ready copy to dist/sharepoint/: core + components, with every snippet
 *       pointing at absolute URLs under the given Site Assets folder. Upload the contents of
 *       dist/sharepoint/ to that folder, then link each Content Editor web part to a snippet.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "webparts.json"), "utf8")).webparts;
const CORE_JS = ["ofx-config.js", "ofx-icons.js", "ofx-core.js", "ofx-data.js", "ofx-services.js"];

function snippet(wp, corePath, compPath) {
  const props = JSON.stringify(wp.props || {}).replace(/'/g, "&#39;");
  return [
    "<!--",
    `  OFX web part: ${wp.title}`,
    `  SharePoint list(s): ${wp.lists}`,
    "  How to use: Content Editor web part → Edit Web Part → Content Link → this file.",
    "  Configure it by editing data-ofx-props (JSON). Several web parts can share a page; core files load once.",
    "-->",
    `<link rel="stylesheet" href="${corePath}ofx-core.css">`,
    `<link rel="stylesheet" href="${compPath}${wp.name}.css">`,
    "",
    `<div data-ofx-component="${wp.name}" data-ofx-props='${props}'></div>`,
    "",
    ...CORE_JS.map((f) => `<script src="${corePath}${f}"></script>`),
    `<script src="${compPath}${wp.name}.js"></script>`,
    "",
  ].join("\n");
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name), d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const args = process.argv.slice(2);
const spIndex = args.indexOf("--sharepoint");

if (spIndex === -1) {
  for (const wp of manifest) {
    const dir = path.join(ROOT, "components", wp.name);
    if (!fs.existsSync(path.join(dir, wp.name + ".js"))) { console.warn("skip (no js): " + wp.name); continue; }
    fs.writeFileSync(path.join(dir, wp.name + ".html"), snippet(wp, "../../core/", ""));
  }
  console.log(`Wrote ${manifest.length} snippets to components/*/<name>.html`);
} else {
  const base = (args[spIndex + 1] || "").replace(/\/+$/, "");
  if (/^[A-Za-z]:[\\/]/.test(base)) {
    console.error("The base URL arrived as a disk path (" + base + "). Git Bash rewrites arguments that start with '/'.");
    console.error("Run it from PowerShell/cmd, or prefix the command with MSYS_NO_PATHCONV=1.");
    process.exit(1);
  }
  if (!/^(\/|https?:\/\/)/.test(base)) { console.error("Usage: node tools/build.js --sharepoint /sites/<site>/SiteAssets/ofx"); process.exit(1); }
  const out = path.join(ROOT, "dist", "sharepoint");
  fs.rmSync(out, { recursive: true, force: true });
  copyDir(path.join(ROOT, "core"), path.join(out, "core"));
  copyDir(path.join(ROOT, "components"), path.join(out, "components"));
  for (const wp of manifest) {
    fs.writeFileSync(path.join(out, "components", wp.name, wp.name + ".html"), snippet(wp, `${base}/core/`, `${base}/components/${wp.name}/`));
  }
  console.log(`SharePoint package written to ${path.relative(ROOT, out)} (base URL ${base}).`);
  console.log("Next: edit core/ofx-config.js there (pages → your .aspx URLs, demoLogin → false), then upload.");
}
