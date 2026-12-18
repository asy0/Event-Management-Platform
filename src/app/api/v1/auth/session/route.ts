import { endpoint, json } from "@/lib/http";
import { organizerFromSession, sessionIdFromRequest } from "@/lib/session";
import { AppError } from "@/domain/errors";

export const GET = endpoint(async (req) => {
  const organizer = await organizerFromSession(sessionIdFromRequest(req));
  if (!organizer) {
    throw new AppError(401, "UNAUTHENTICATED", "Bitte melde dich an.");
  }
  return json({ organizer });
});
