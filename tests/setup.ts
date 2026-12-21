import { beforeEach } from "vitest";
import { sql } from "../src/lib/db";

beforeEach(async () => {
  await sql(
    "truncate table registration_attempts, login_failures, waitlist_entries, registrations, sessions, events, organizers cascade",
  );
});
