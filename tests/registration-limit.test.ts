import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { jsonRequest, readBody } from "./helpers";

async function register(email: string, ip: string) {
  return registerAccount(
    jsonRequest(
      "http://catchup.test/api/v1/auth/register",
      {
        name: "Laufgruppe Donau",
        email,
        password: "Laufgruppe2026",
      },
      undefined,
      { "x-forwarded-for": ip },
    ),
  );
}

describe("registration limit", () => {
  it("stops the eleventh account from the same address within an hour", async () => {
    for (let index = 1; index <= 10; index += 1) {
      const response = await register(`konto${index}@limit.example`, "203.0.113.10");
      expect(response.status).toBe(201);
    }

    const blocked = await register("konto11@limit.example", "203.0.113.10");
    expect(blocked.status).toBe(429);
    expect((await readBody(blocked)).error?.code).toBe("REGISTRATION_LIMITED");

    const other = await register("andere@limit.example", "203.0.113.11");
    expect(other.status).toBe(201);
  });
});
