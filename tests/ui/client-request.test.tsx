import { describe, expect, it } from "vitest";
import { requestHeaders } from "@/lib/client-request";

describe("requestHeaders", () => {
  it("übernimmt das CSRF-Token aus dem Cookie", () => {
    document.cookie = "catchup_csrf=ui-csrf-token-value-32charsxxx";
    const headers = requestHeaders({ "content-type": "application/json" });
    expect(headers.get("x-catchup-request")).toBe("1");
    expect(headers.get("x-catchup-csrf")).toBe("ui-csrf-token-value-32charsxxx");
    expect(headers.get("content-type")).toBe("application/json");
  });
});
