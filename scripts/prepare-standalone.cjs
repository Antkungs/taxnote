// After `next build`, stage the standalone bundle for Electron packaging:
//   1. copy static assets, public, and db migrations into the bundle
//   2. dereference the native-module symlinks (pnpm) into REAL files, so
//      electron-builder — which does not follow symlinks — actually ships them
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const STANDALONE = path.join(ROOT, ".next", "standalone");

function copyDir(from, to) {
  fs.cpSync(from, to, { recursive: true, dereference: true, force: true });
}

// 1. assets the standalone server serves at runtime
copyDir(path.join(ROOT, ".next", "static"), path.join(STANDALONE, ".next", "static"));
if (fs.existsSync(path.join(ROOT, "public"))) {
  copyDir(path.join(ROOT, "public"), path.join(STANDALONE, "public"));
}
copyDir(path.join(ROOT, "db", "migrations"), path.join(STANDALONE, "db", "migrations"));

// 2. dereference native modules the forked server needs (require() from bundle)
const NATIVE = ["better-sqlite3", "bindings", "file-uri-to-path"];
for (const mod of NATIVE) {
  const link = path.join(STANDALONE, "node_modules", mod);
  if (!fs.existsSync(link)) continue;
  const real = fs.realpathSync(link);
  if (real === link) continue; // already a real dir
  fs.rmSync(link, { recursive: true, force: true });
  copyDir(real, link);
}

console.log("[prepare-standalone] staged assets + dereferenced native modules");
