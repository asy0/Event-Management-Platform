export const CSRF_TOKEN = "test-csrf-token-value-32charsxxx";

export function withCsrfCookie(cookie?: string) {
  const csrf = `catchup_csrf=${CSRF_TOKEN}`;
  return cookie ? `${cookie}; ${csrf}` : csrf;
}

export function eventBody(overrides: Record<string, unknown> = {}) {
  const start = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  return {
    title: "Keramik am Abend",
    description: "Drehen, brennen, glasieren. Keine Vorkenntnisse nötig.",
    location: "Atelier Nord, Wien",
    category: "workshop",
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    capacity: 2,
    ...overrides,
  };
}

export function jsonRequest(
  url: string,
  body: unknown,
  cookie?: string,
  headers: Record<string, string> = {},
) {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-catchup-request": "1",
      "x-catchup-csrf": CSRF_TOKEN,
      cookie: withCsrfCookie(cookie),
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

export function getRequest(url: string, cookie?: string) {
  return new Request(url, {
    headers: cookie ? { cookie } : {},
  });
}

export async function readBody(response: Response): Promise<{
  error?: { code: string; message: string };
  [key: string]: unknown;
}> {
  return response.json() as Promise<{
    error?: { code: string; message: string };
    [key: string]: unknown;
  }>;
}

export function cookieFrom(response: Response): string {
  const header = response.headers.get("set-cookie");
  if (!header) throw new Error("expected a session cookie");
  return header.split(";")[0] ?? header;
}
