"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { identifyUser } from "@/lib/clarity";

export default function ClarityIdentifier() {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user?.id) {
      identifyUser(
        session.user.id,
        session.user.email || undefined,
        session.user.name || undefined,
        {
          role: session.user.role,
          phone: session.user.phone || "",
        }
      );
    }
  }, [session]);

  return null;
}
