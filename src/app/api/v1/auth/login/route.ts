import { loginOrganizer } from "@/services/auth-service";
import { json, mutation, readJson } from "@/lib/http";
import { replaceSession, sessionCookieHeader } from "@/lib/session";

export const POST = mutation(async (req) => {
  const organizer = await loginOrganizer(await readJson(req));
  const sessionId = await replaceSession(organizer.id);
  const response = json({ organizer });
  response.headers.append("set-cookie", sessionCookieHeader(sessionId, req));
  return response;
});
