"use client";

import { useEffect } from "react";
import {
  followsAccountSynced,
  syncFollowsWithAccount,
} from "@/components/follows-store";

/** Einmal pro Sitzung Folgen vom Konto holen und mit dem Browser mergen. */
export function FollowsSync() {
  useEffect(() => {
    if (followsAccountSynced()) return;
    void syncFollowsWithAccount();
  }, []);
  return null;
}
