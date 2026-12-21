import { csrfCookieHeader, csrfTokenFromRequest, newCsrfToken } from "@/lib/csrf";
import { endpoint, json } from "@/lib/http";

const TOKEN_SHAPE = /^[A-Za-z0-9_-]{32,}$/;

export const GET = endpoint(async (req) => {
  const existing = csrfTokenFromRequest(req);
  const token = existing && TOKEN_SHAPE.test(existing) ? existing : newCsrfToken();
  const response = json({ token });
  response.headers.append("set-cookie", csrfCookieHeader(token, req));
  return response;
});
