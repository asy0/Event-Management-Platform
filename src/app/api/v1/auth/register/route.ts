import { clientKey } from "@/lib/client-key";
import {
  assertRegistrationAllowed,
  recordRegistrationAttempt,
  registerOrganizer,
} from "@/services/auth-service";
import { json, mutation, readJson } from "@/lib/http";
import { replaceSession, sessionCookieHeader } from "@/lib/session";

export const POST = mutation(async (req) => {
  const client = clientKey(req);
  await assertRegistrationAllowed(client);
  const organizer = await registerOrganizer(await readJson(req));
  await recordRegistrationAttempt(client);
  const sessionId = await replaceSession(organizer.id);
  const response = json({ organizer }, 201);
  response.headers.append("set-cookie", sessionCookieHeader(sessionId, req));
  return response;
});
