import { beforeEach } from "vitest";
import { sql } from "../src/lib/db";

beforeEach(async () => {
  await sql("truncate table registrations, sessions, events, organizers cascade");
});
