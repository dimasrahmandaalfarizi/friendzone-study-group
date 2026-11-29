import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { spawn } from "node:child_process";

const mode = process.argv[2] || "dev";
const extraArgs = process.argv.slice(3);

// Canonicalize NTFS path casing on Windows so a fresh Node/Next child process
// starts strictly from uppercase e.g. D:\LOMBA\web (avoids React dual-load & RSC Manifest bugs).
let canonicalDir = process.cwd();
try {
  canonicalDir = fs.realpathSync.native(canonicalDir);
} catch {
  // ignore fallback
}
if (process.platform === "win32") {
  canonicalDir = canonicalDir.replace(/^[a-z]:/, (d) => d.toUpperCase());
}

const childEnv = {
  ...process.env,
  PWD: canonicalDir,
  INIT_CWD: canonicalDir,
};

function getPortFromArgs(args) {
  for (let i = 0; i < args.length; i += 1) {
    if ((args[i] === "-p" || args[i] === "--port") && args[i + 1]) {
      return Number(args[i + 1]) || 3000;
    }
    if (args[i].startsWith("--port=")) {
      return Number(args[i].split("=")[1]) || 3000;
    }
  }
  return Number(process.env.PORT) || 3000;
}

function checkPortInUse(port) {
  return new Promise((resolve) => {
    const tester = net
      .createServer()
      .once("error", () => resolve(true))
      .once("listening", () => {
        tester.close(() => resolve(false));
      })
      .listen(port, "127.0.0.1");
  });
}

function shouldCleanDevCache(nextDir) {
  if (!fs.existsSync(nextDir)) return false;

  const buildIdFile = path.join(nextDir, "BUILD_ID");
  const devMarkerFile = path.join(nextDir, ".dev-session");
  const rscManifestFile = path.join(
    nextDir,
    "server",
    "app",
    "page_client-reference-manifest.js"
  );

  if (fs.existsSync(buildIdFile)) {
    console.log("[next-safe] Removing production .next build before starting dev...");
    return true;
  }

  // If .next exists without a dev-session marker (e.g. interrupted build), clean it.
  if (!fs.existsSync(devMarkerFile)) {
    console.log("[next-safe] Cleaning stale or partial .next cache before starting dev...");
    return true;
  }

  if (fs.existsSync(rscManifestFile)) {
    try {
      const content = fs.readFileSync(rscManifestFile, "utf8");
      const escapedLower = canonicalDir
        .replace(/^[A-Z]:/, (d) => d.toLowerCase())
        .replace(/\\/g, "\\\\");
      if (content.includes(escapedLower)) {
        console.log("[next-safe] Cleaning mismatched lowercase-path .next cache...");
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

async function main() {
  const port = getPortFromArgs(extraArgs);
  const portInUse = await checkPortInUse(port);

  // Isolate production build into .next-build if a dev server is already running
  // so running `npm run build` never breaks live CSS/JS chunks in the browser.
  let distFolder = process.env.NEXT_DIST_DIR || ".next";
  if (mode === "build" && !process.env.NEXT_DIST_DIR && portInUse) {
    distFolder = ".next-build";
    childEnv.NEXT_DIST_DIR = distFolder;
    console.log(
      `[next-safe] Dev server active on port ${port}; isolating build into ${distFolder} so live CSS stays intact.`
    );
  }

  const nextDir = path.join(canonicalDir, distFolder);

  if (mode === "dev") {
    if (shouldCleanDevCache(nextDir)) {
      fs.rmSync(nextDir, { recursive: true, force: true });
    }
    fs.mkdirSync(nextDir, { recursive: true });
    fs.writeFileSync(path.join(nextDir, ".dev-session"), String(Date.now()), "utf8");

    if (portInUse) {
      console.warn(
        `[next-safe] WARNING: Port ${port} sedang dipakai proses lain. Hentikan server lama (Ctrl+C) jika localhost:${port} masih menyajikan cache lama.`
      );
    }
  } else if (mode === "build" && fs.existsSync(nextDir)) {
    fs.rmSync(nextDir, { recursive: true, force: true });
  }

  // Resolve Node executable in canonical NTFS case too on Windows
  let execNode = process.execPath;
  if (process.platform === "win32") {
    execNode = execNode.replace(/^[a-z]:/, (d) => d.toUpperCase());
  }
  const nextBin = path.join(
    canonicalDir,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next"
  );

  const child = spawn(execNode, [nextBin, mode, ...extraArgs], {
    cwd: canonicalDir,
    stdio: "inherit",
    env: childEnv,
  });

  const forwardSignal = (sig) => {
    if (!child.killed) {
      child.kill(sig);
    }
  };
  process.on("SIGINT", () => forwardSignal("SIGINT"));
  process.on("SIGTERM", () => forwardSignal("SIGTERM"));

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
    } else {
      process.exit(code ?? 0);
    }
  });
}

main();
