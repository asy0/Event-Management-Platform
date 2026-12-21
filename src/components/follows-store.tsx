"use client";

import { useSyncExternalStore } from "react";
import {
  mergeFollows,
  parseFollows,
  type FollowedOrganizer,
} from "@/domain/follows";
import { requestHeaders } from "@/lib/client-request";

export const FOLLOWS_KEY = "catchup.follows";
const FOLLOWS_EVENT = "catchup-follows";
const EMPTY: FollowedOrganizer[] = [];

let cacheRaw = "";
let cacheList: FollowedOrganizer[] = EMPTY;
let syncing = false;
let accountSynced = false;

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(FOLLOWS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(FOLLOWS_EVENT, onStoreChange);
  };
}

function read(): FollowedOrganizer[] {
  try {
    const raw = localStorage.getItem(FOLLOWS_KEY) ?? "";
    if (raw === cacheRaw) return cacheList;
    cacheRaw = raw;
    cacheList = parseFollows(raw || null);
    return cacheList;
  } catch {
    return EMPTY;
  }
}

export function useFollows(): FollowedOrganizer[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function writeFollows(next: FollowedOrganizer[], options?: { sync?: boolean }) {
  const raw = JSON.stringify(next);
  localStorage.setItem(FOLLOWS_KEY, raw);
  cacheRaw = raw;
  cacheList = next;
  window.dispatchEvent(new Event(FOLLOWS_EVENT));
  if (options?.sync === false) return;
  void pushFollowsToAccount(next);
}

async function sessionOk(): Promise<boolean> {
  try {
    const response = await fetch("/api/v1/auth/session", { credentials: "same-origin" });
    return response.ok;
  } catch {
    return false;
  }
}

async function pushFollowsToAccount(follows: FollowedOrganizer[]) {
  if (!(await sessionOk())) return;
  try {
    await fetch("/api/v1/me/follows", {
      method: "PUT",
      credentials: "same-origin",
      headers: requestHeaders({ "content-type": "application/json" }),
      body: JSON.stringify({ follows }),
    });
  } catch {
    // Browser-Folgen bleiben; Sync kann später nachgeholt werden.
  }
}

/** Beim Login: Konto und Browser zusammenführen und speichern. */
export async function syncFollowsWithAccount(): Promise<FollowedOrganizer[]> {
  if (syncing) return read();
  syncing = true;
  try {
    const response = await fetch("/api/v1/me/follows", { credentials: "same-origin" });
    if (response.status === 401) {
      accountSynced = false;
      return read();
    }
    if (!response.ok) return read();
    const body = (await response.json()) as { follows?: FollowedOrganizer[] };
    const remote = Array.isArray(body.follows) ? body.follows : [];
    const merged = mergeFollows(read(), remote);
    writeFollows(merged, { sync: false });
    const save = await fetch("/api/v1/me/follows", {
      method: "PUT",
      credentials: "same-origin",
      headers: requestHeaders({ "content-type": "application/json" }),
      body: JSON.stringify({ follows: merged }),
    });
    if (save.ok) {
      const saved = (await save.json()) as { follows?: FollowedOrganizer[] };
      if (Array.isArray(saved.follows)) {
        writeFollows(saved.follows, { sync: false });
        accountSynced = true;
        return saved.follows;
      }
    }
    accountSynced = true;
    return merged;
  } catch {
    return read();
  } finally {
    syncing = false;
  }
}

export function resetFollowAccountSync() {
  accountSynced = false;
}

export function followsAccountSynced() {
  return accountSynced;
}
