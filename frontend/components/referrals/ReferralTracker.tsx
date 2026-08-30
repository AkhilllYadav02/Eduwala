"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";

export function ReferralTracker() {
  const searchParams = useSearchParams();
  const ref = searchParams?.get("ref");
  const trackedRef = useRef(false);

  useEffect(() => {
    if (ref && !trackedRef.current) {
      trackedRef.current = true;
      // Track the click on the backend
      api.post("/referrals/track-click", { code: ref }).catch((err) => {
        console.error("Failed to track referral click", err);
      });
    }
  }, [ref]);

  return null;
}
