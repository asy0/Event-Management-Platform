import { json, mutation } from "@/lib/http";
import {
  clearCookieHeader,
  destroySession,
  sessionIdFromRequest,
} from "@/lib/session";

export const POST = mutation(async (req) => {
  await destroySession(sessionIdFromRequest(req));
  const response = json({ message: "Abgemeldet." });
  response.headers.append("set-cookie", clearCookieHeader(req));
  return response;
});
