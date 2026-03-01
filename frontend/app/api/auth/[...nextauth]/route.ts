import { handlers } from "@/auth";
import { NextRequest } from "next/server";

export const GET = async (req: NextRequest) => {
    console.log("🔥 [DEBUG] GET /api/auth/[...nextauth] called");
    return handlers.GET(req);
};

export const POST = async (req: NextRequest) => {
    console.log("🔥 [DEBUG] POST /api/auth/[...nextauth] called");
    return handlers.POST(req);
};
