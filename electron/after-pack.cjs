// electron-builder drops node_modules from extraResources, so we place the
// standalone bundle's node_modules into the packaged app ourselves, then
// overwrite better_sqlite3.node with the Electron-ABI binary @electron/rebuild
// produced (the standalone copy is built for the system Node ABI).
const fs = require("node:fs");
const path = require("node:path");

function find(root, name) {
  const out = [];
  const walk = (dir) => {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name === name) out.push(p);
    }
  };
  walk(root);
  return out;
}

const HOST = { darwin: "darwin", win32: "win32", linux: "linux" }[process.platform];

exports.default = async function afterPack(context) {
  // The forced better_sqlite3.node is built for the HOST OS. Cross-building (e.g.
  // a Windows target on macOS) would ship a binary for the wrong OS — refuse it
  // loudly rather than produce an app that crashes on launch. Build the Windows
  // installer on Windows (see docs/DESKTOP-BUILD.md).
  if (context.electronPlatformName !== HOST) {
    throw new Error(
      `afterPack: cannot cross-build ${context.electronPlatformName} on ${HOST} — ` +
        `better-sqlite3 must be compiled on the target OS. Build this target on that OS.`,
    );
  }

  const projectRoot = context.packager.projectDir;
  const resourcesApp =
    context.electronPlatformName === "darwin"
      ? path.join(
          context.appOutDir,
          `${context.packager.appInfo.productFilename}.app`,
          "Contents",
          "Resources",
          "app",
        )
      : path.join(context.appOutDir, "resources", "app");

  // 1. node_modules for the forked Next server
  const src = path.join(projectRoot, ".next", "standalone", "node_modules");
  const dest = path.join(resourcesApp, "node_modules");
  fs.cpSync(src, dest, { recursive: true, dereference: true, force: true });

  // 2. swap in the Electron-ABI better_sqlite3.node EVERYWHERE in the packaged
  //    app — both the standalone copy (server) and app.asar.unpacked (main
  //    process). The freshest binary under the project's node_modules is the one
  //    @electron/rebuild just produced for Electron's ABI.
  const built = find(path.join(projectRoot, "node_modules"), "better_sqlite3.node").sort(
    (a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs,
  )[0];
  if (!built) throw new Error("afterPack: electron-built better_sqlite3.node not found");
  const targets = find(context.appOutDir, "better_sqlite3.node");
  for (const t of targets) fs.copyFileSync(built, t);

  console.log(
    `[afterPack] copied node_modules + patched ${targets.length} better_sqlite3.node (Electron ABI)`,
  );
};
