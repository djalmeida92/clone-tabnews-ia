import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : null;
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(port);
      });
    });
  });
}

function waitForPort(port, serverProcess, timeoutMs = 20000) {
  const start = Date.now();

  return new Promise((resolve, reject) => {
    let settled = false;

    const onEarlyExit = (code, signal) => {
      if (!settled) {
        settled = true;
        reject(
          new Error(
            `Next.js server exited prematurely (code=${code}, signal=${signal})`,
          ),
        );
      }
    };

    serverProcess.once("exit", onEarlyExit);

    const check = () => {
      if (settled) return;

      const socket = net.createConnection({ port, host: "127.0.0.1" });
      socket.once("connect", () => {
        socket.destroy();
        settled = true;
        serverProcess.off("exit", onEarlyExit);
        resolve();
      });

      socket.once("error", () => {
        socket.destroy();
        if (Date.now() - start >= timeoutMs) {
          settled = true;
          serverProcess.off("exit", onEarlyExit);
          reject(
            new Error(`Timed out waiting for Next.js server on port ${port}`),
          );
          return;
        }
        setTimeout(check, 150);
      });
    };

    check();
  });
}

function stopServer(serverProcess) {
  if (!serverProcess || serverProcess.exitCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      if (serverProcess.exitCode === null) {
        serverProcess.kill("SIGKILL");
      }
    }, 5000);

    serverProcess.once("exit", () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    serverProcess.kill("SIGTERM");
  });
}

export async function startServer() {
  // `next start` does not load .env.development, so load it explicitly.
  // Variables already set in the environment (e.g. CI) take precedence.
  process.loadEnvFile(path.resolve(process.cwd(), ".env.development"));

  const port = await getAvailablePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  const nextBin = path.resolve(
    process.cwd(),
    "node_modules/next/dist/bin/next",
  );

  const serverProcess = spawn(
    process.execPath,
    [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"],
    { stdio: "ignore" },
  );

  await waitForPort(port, serverProcess);

  return { baseUrl, stop: () => stopServer(serverProcess) };
}
