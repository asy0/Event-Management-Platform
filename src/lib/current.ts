import { cookies } from "next/headers";
import { organizerFromSession, SESSION_COOKIE, type SessionOrganizer } from "@/lib/session";

export async function currentOrganizer(): Promise<SessionOrganizer | null> {
  const jar = await cookies();
  return organizerFromSession(jar.get(SESSION_COOKIE)?.value);
}
