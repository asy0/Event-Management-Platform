import { sql } from "@/lib/db";
import { endpoint, json } from "@/lib/http";

export const GET = endpoint(async () => {
  await sql("select 1 as ok");
  return json({ status: "ok", application: "CatchUp" });
});
