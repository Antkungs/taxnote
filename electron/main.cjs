// Electron main: spawn the Next.js standalone server in LOCAL mode, then show it.
const { app, BrowserWindow, shell } = require("electron");
const path = require("node:path");
const http = require("node:http");
const net = require("node:net");
const { fork } = require("node:child_process");
const { ensureDb } = require("./ensure-db.cjs");

const isDev = !app.isPackaged;
let serverProc = null;

function migrationsDir() {
  return isDev
    ? path.join(__dirname, "..", "db", "migrations")
    : path.join(process.resourcesPath, "app", "db", "migrations");
}

// In a packaged app the standalone server lives in resources/app.
function serverEntry() {
  return isDev
    ? path.join(__dirname, "..", ".next", "standalone", "server.js")
    : path.join(process.resourcesPath, "app", "server.js");
}

function staticRoot() {
  return isDev
    ? path.join(__dirname, "..", ".next", "standalone")
    : path.join(process.resourcesPath, "app");
}

function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

function waitForServer(port, timeoutMs = 20000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      const req = http.get({ host: "127.0.0.1", port, path: "/app" }, (res) => {
        res.destroy();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - started > timeoutMs) reject(new Error("server did not start"));
        else setTimeout(tick, 250);
      });
    };
    tick();
  });
}

async function startServer() {
  const dbDir = path.join(app.getPath("userData"), "db");
  ensureDb(dbDir, migrationsDir()); // create/upgrade schema before the server opens it
  const port = await freePort();
  serverProc = fork(serverEntry(), [], {
    cwd: staticRoot(),
    env: {
      ...process.env,
      LOCAL_MODE: "1",
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
      NODE_ENV: "production",
      // The notebook DB lives in the OS user-data folder.
      TAXNOTE_DB_DIR: dbDir,
      // next-auth wants a secret even though LOCAL mode never issues sessions.
      AUTH_SECRET: "local-desktop-not-used",
      AUTH_TRUST_HOST: "true",
    },
    stdio: isDev ? "inherit" : "ignore",
  });
  await waitForServer(port);
  return port;
}

async function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: "#faf9f4",
    title: "TaxNote",
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  // External links open in the real browser, not inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  const port = await startServer();
  await win.loadURL(`http://127.0.0.1:${port}/app`);
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
app.on("quit", () => {
  if (serverProc) serverProc.kill();
});
