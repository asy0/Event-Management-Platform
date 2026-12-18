"use client";

import { useSyncExternalStore } from "react";
import { parseLikes, type SavedEvent } from "@/domain/likes";

export const LIKES_KEY = "catchup.likes";
const LIKES_EVENT = "catchup-likes";
const EMPTY: SavedEvent[] = [];

let cacheRaw = "";
let cacheList: SavedEvent[] = EMPTY;

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(LIKES_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(LIKES_EVENT, onStoreChange);
  };
}

function read(): SavedEvent[] {
  try {
    const raw = localStorage.getItem(LIKES_KEY) ?? "";
    if (raw === cacheRaw) return cacheList;
    cacheRaw = raw;
    cacheList = parseLikes(raw || null);
    return cacheList;
  } catch {
    return EMPTY;
  }
}

export function useLikes(): SavedEvent[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function writeLikes(next: SavedEvent[]) {
  const raw = JSON.stringify(next);
  localStorage.setItem(LIKES_KEY, raw);
  cacheRaw = raw;
  cacheList = next;
  window.dispatchEvent(new Event(LIKES_EVENT));
}
