import { describe, it, expect } from "vitest";
import { normalizeOpenApiSpecUrl } from "@/spec-url.js";

describe("normalizeOpenApiSpecUrl", () => {
  it("returns canonical href for https URL", () => {
    const href = normalizeOpenApiSpecUrl("https://example.com/api/openapi.yaml");
    expect(href).toBe("https://example.com/api/openapi.yaml");
  });

  it("trims whitespace", () => {
    const href = normalizeOpenApiSpecUrl("  https://example.com/spec.json  ");
    expect(href).toBe("https://example.com/spec.json");
  });

  it("normalizes URL per URL constructor rules", () => {
    const href = normalizeOpenApiSpecUrl("HTTPS://Example.COM/path/../openapi.yaml");
    expect(href).toBe("https://example.com/openapi.yaml");
  });

  it("rejects empty string", () => {
    expect(() => normalizeOpenApiSpecUrl("")).toThrow("OPENAPI_SPEC_URL is empty");
  });

  it("rejects whitespace-only", () => {
    expect(() => normalizeOpenApiSpecUrl("   \t  ")).toThrow("OPENAPI_SPEC_URL is empty");
  });

  it("rejects invalid URL", () => {
    expect(() => normalizeOpenApiSpecUrl("not a url")).toThrow("not a valid URL");
  });

  it("rejects file protocol", () => {
    expect(() => normalizeOpenApiSpecUrl("file:///etc/passwd")).toThrow("only http and https");
  });

  it("rejects ftp protocol", () => {
    expect(() => normalizeOpenApiSpecUrl("ftp://example.com/spec.yaml")).toThrow("only http and https");
  });

  it("allows http", () => {
    expect(normalizeOpenApiSpecUrl("http://127.0.0.1:8080/openapi.json")).toBe("http://127.0.0.1:8080/openapi.json");
  });
});
