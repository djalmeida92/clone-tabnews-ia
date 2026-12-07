import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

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

describe("Production server", () => {
  let serverProcess;
  let baseUrl;

  beforeAll(async () => {
    const port = await getAvailablePort();
    baseUrl = `http://127.0.0.1:${port}`;

    const nextBin = path.resolve(
      process.cwd(),
      "node_modules/next/dist/bin/next",
    );

    serverProcess = spawn(
      process.execPath,
      [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"],
      {
        stdio: "ignore",
      },
    );

    await waitForPort(port, serverProcess);
  });

  afterAll(async () => {
    await stopServer(serverProcess);
  });

  it("returns 200 and displays 'Em Construção' on the home page", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/Em Construção/i);
  });

  it("returns 404 for a non-existent route", async () => {
    const response = await fetch(`${baseUrl}/rota-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
