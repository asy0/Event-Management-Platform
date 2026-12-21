import { describe, expect, it } from "vitest";
import { GET as csrf } from "../src/app/api/v1/auth/csrf/route";
import { GET as session } from "../src/app/api/v1/auth/session/route";
import { CSRF_TOKEN, getRequest, readBody } from "./helpers";

describe("csrf token", () => {
  it("gibt ein neues Token aus und behält ein vorhandenes", async () => {
    const fresh = await csrf(getRequest("http://catchup.test/api/v1/auth/csrf"));
    expect(fresh.status).toBe(200);
    const created = await readBody(fresh);
    expect(String(created.token)).toMatch(/^[A-Za-z0-9_-]{32,}$/);
    expect(fresh.headers.get("set-cookie")).toContain("catchup_csrf=");

    const again = await csrf(
      getRequest("http://catchup.test/api/v1/auth/csrf", `catchup_csrf=${CSRF_TOKEN}`),
    );
    expect((await readBody(again)).token).toBe(CSRF_TOKEN);
  });

  it("weist die Session ohne Cookie zurück", async () => {
    const response = await session(getRequest("http://catchup.test/api/v1/auth/session"));
    expect(response.status).toBe(401);
    expect((await readBody(response)).error?.code).toBe("UNAUTHENTICATED");
  });
});
