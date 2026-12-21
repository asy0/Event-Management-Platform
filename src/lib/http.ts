import { NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { CSRF_HEADER, csrfTokenFromRequest, csrfTokensMatch } from "@/lib/csrf";

export function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status });
}

export async function readJson(req: Request): Promise<unknown> {
  const length = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(length) && length > 100_000) {
    throw new AppError(413, "VALIDATION", "Die Anfrage ist zu groß.");
  }
  const text = await req.text();
  if (!text) {
    throw new AppError(400, "VALIDATION", "Der Inhalt fehlt.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AppError(400, "VALIDATION", "Der Inhalt ist kein gültiges JSON.");
  }
}

function fail(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }
  console.error(error);
  return json(
    {
      error: {
        code: "INTERNAL",
        message: "Die Anfrage konnte nicht verarbeitet werden.",
      },
    },
    500,
  );
}

export function endpoint<Args extends unknown[]>(
  handler: (req: Request, ...args: Args) => Promise<Response>,
) {
  return async (req: Request, ...args: Args) => {
    try {
      return await handler(req, ...args);
    } catch (error) {
      return fail(error);
    }
  };
}

export const REQUEST_HEADER = "x-catchup-request";

export function mutation<Args extends unknown[]>(
  handler: (req: Request, ...args: Args) => Promise<Response>,
) {
  return async (req: Request, ...args: Args) => {
    const site = req.headers.get("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") {
      return json(
        {
          error: {
            code: "CROSS_SITE",
            message: "Diese Anfrage kommt nicht von der Anwendung.",
          },
        },
        403,
      );
    }
    if (req.headers.get(REQUEST_HEADER) !== "1") {
      return json(
        {
          error: {
            code: "CROSS_SITE",
            message: "Diese Anfrage kommt nicht von der Anwendung.",
          },
        },
        403,
      );
    }
    if (!csrfTokensMatch(csrfTokenFromRequest(req), req.headers.get(CSRF_HEADER))) {
      return json(
        {
          error: {
            code: "CROSS_SITE",
            message: "Diese Anfrage kommt nicht von der Anwendung.",
          },
        },
        403,
      );
    }
    try {
      return await handler(req, ...args);
    } catch (error) {
      return fail(error);
    }
  };
}
