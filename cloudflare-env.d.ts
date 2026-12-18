/// <reference types="@cloudflare/workers-types" />

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL?: string;
      CATCHUP_DB?: string;
      CATCHUP_REQUIRE_PG?: string;
    }
  }
}

export {};
