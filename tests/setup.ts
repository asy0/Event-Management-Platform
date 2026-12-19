import { beforeEach } from "vitest";
import { sql } from "../src/lib/db";

beforeEach(async () => {
  await sql(
    "truncate table waitlist_entries, registrations, sessions, events, organizers cascade",
  );
});
