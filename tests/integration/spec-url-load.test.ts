import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { schemaStore } from "@/schema-store.js";
import { normalizeOpenApiSpecUrl } from "@/spec-url.js";
import { suppressConsole } from "@tests/utils/test-helpers.js";

/** Minimal OpenAPI 3.1 document (no external refs) */
const MINIMAL_OPENAPI_JSON = JSON.stringify({
  openapi: "3.1.0",
  info: { title: "HTTP URL Load Test API", version: "2.0.0" },
  paths: {
    "/health": {
      get: {
        operationId: "getHealth",
        summary: "Health",
        responses: { "200": { description: "ok" } },
      },
    },
  },
});

describe("loadSchema from HTTP URL", () => {
  let restoreConsole: () => void;

  beforeEach(() => {
    restoreConsole = suppressConsole();
    schemaStore.clearSchema();
  });

  afterEach(() => {
    restoreConsole();
    schemaStore.clearSchema();
  });

  it("loads spec from a local HTTP server and stores canonical URL in metadata", async () => {
    const server = createServer((req, res) => {
      if (req.url === "/openapi.json") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(MINIMAL_OPENAPI_JSON);
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve, reject) => {
      server.listen(0, "127.0.0.1", () => resolve());
      server.on("error", reject);
    });

    try {
      const { port } = server.address() as AddressInfo;
      const raw = `http://127.0.0.1:${port}/openapi.json`;
      const canonicalUrl = normalizeOpenApiSpecUrl(raw);

      await schemaStore.loadSchema(canonicalUrl);

      expect(schemaStore.hasSchema()).toBe(true);
      const metadata = schemaStore.getMetadata();
      expect(metadata?.path).toBe(canonicalUrl);
      expect(metadata?.title).toBe("HTTP URL Load Test API");
      expect(metadata?.version).toBe("2.0.0");
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
