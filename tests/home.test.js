import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startServer } from "./helpers/server.js";

describe("Production server", () => {
  let server;

  beforeAll(async () => {
    server = await startServer();
  });

  afterAll(async () => {
    await server.stop();
  });

  it("returns 200 and displays 'Em Construção' on the home page", async () => {
    const response = await fetch(`${server.baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/Em Construção/i);
  });

  it("returns 404 for a non-existent route", async () => {
    const response = await fetch(`${server.baseUrl}/rota-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
