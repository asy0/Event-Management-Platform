import { describe, expect, it } from "vitest";
import { POST as registerAccount } from "../src/app/api/v1/auth/register/route";
import { POST as login } from "../src/app/api/v1/auth/login/route";
import { sql } from "../src/lib/db";
import { jsonRequest, readBody } from "./helpers";

async function register(email: string) {
  const response = await registerAccount(
    jsonRequest("http://catchup.test/api/v1/auth/register", {
      name: "Jonas Leitner",
      email,
      password: "Laufgruppe2026",
    }),
  );
  expect(response.status).toBe(201);
}

async function failLogin(email: string) {
  return login(
    jsonRequest("http://catchup.test/api/v1/auth/login", {
      email,
      password: "falsch-12345",
    }),
  );
}

describe("login lock", () => {
  it("locks the address after five wrong passwords and keeps the same text before that", async () => {
    await register("sperre@example.com");

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await failLogin("sperre@example.com");
      expect(response.status).toBe(401);
      expect((await readBody(response)).error?.message).toBe(
        "E-Mail oder Passwort ist falsch.",
      );
    }

    const locked = await failLogin("sperre@example.com");
    expect(locked.status).toBe(429);
    expect((await readBody(locked)).error?.code).toBe("LOGIN_LOCKED");

    const correct = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "sperre@example.com",
        password: "Laufgruppe2026",
      }),
    );
    expect(correct.status).toBe(429);

    const other = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "sperre@example.com".replace("sperre", "andere"),
        password: "Laufgruppe2026",
      }),
    );
    expect(other.status).toBe(401);
  });

  it("locks an unknown address the same way and opens again after the lock ends", async () => {
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const response = await failLogin("niemand.sperre@example.com");
      expect(response.status).toBe(401);
    }
    const locked = await failLogin("niemand.sperre@example.com");
    expect(locked.status).toBe(429);

    await register("frei@example.com");
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await failLogin("frei@example.com");
    }
    await sql(
      "update login_failures set locked_until = now() - interval '1 minute' where email = $1",
      ["frei@example.com"],
    );
    const opened = await login(
      jsonRequest("http://catchup.test/api/v1/auth/login", {
        email: "frei@example.com",
        password: "Laufgruppe2026",
      }),
    );
    expect(opened.status).toBe(200);

    const again = await failLogin("frei@example.com");
    expect(again.status).toBe(401);
  });
});
