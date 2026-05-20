import { describe, expect, it, vi } from "vitest";
import { authorizeSyncRequest, isSameOriginRequest } from "@/lib/security";

function request(headers: Record<string, string>) {
  return new Request("http://localhost:3000/api/test", { headers });
}

describe("request security helpers", () => {
  it("accepts same-origin browser mutations", () => {
    expect(isSameOriginRequest(request({ origin: "http://localhost:3000", host: "localhost:3000" }))).toBe(true);
  });

  it("rejects cross-origin browser mutations", () => {
    expect(isSameOriginRequest(request({ origin: "https://evil.example", host: "localhost:3000" }))).toBe(false);
  });

  it("requires sync authorization outside development same-origin calls", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SYNC_SECRET", "secret");
    const response = authorizeSyncRequest(request({ authorization: "Bearer wrong", host: "example.com", origin: "https://example.com" }));
    expect(response?.status).toBe(401);
    vi.unstubAllEnvs();
  });
});
