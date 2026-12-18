import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getConnectionConfig } from "../../../../infra/database.js";
import { startServer } from "../../../helpers/server.js";

describe("GET /api/v1/status", () => {
  let server;

  beforeAll(async () => {
    server = await startServer();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("returns the current date and the real database status", async () => {
    const response = await fetch(`${server.baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const updatedAt = new Date(body.updated_at);
    expect(updatedAt.toISOString()).toBe(body.updated_at);
    expect(Math.abs(Date.now() - updatedAt.getTime())).toBeLessThan(60000);

    // Compare against values read directly from the real database.
    const client = new pg.Client(getConnectionConfig());
    await client.connect();
    const version = await client.query("SHOW server_version;");
    const maxConnections = await client.query("SHOW max_connections;");
    await client.end();

    const { database } = body.dependencies;
    expect(database.version).toBe(version.rows[0].server_version);
    expect(database.max_connections).toBe(
      Number(maxConnections.rows[0].max_connections),
    );
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
  });
});
