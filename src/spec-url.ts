import { URL } from "node:url";

/**
 * Normalize and validate a user-provided OpenAPI spec URL for auto-load.
 * Only http and https are allowed. Returns the canonical serialized URL (URL#href).
 */
export function normalizeOpenApiSpecUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("OPENAPI_SPEC_URL is empty");
  }

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("Invalid OPENAPI_SPEC_URL: not a valid URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Invalid OPENAPI_SPEC_URL: only http and https are allowed (got ${url.protocol})`);
  }

  return url.href;
}
