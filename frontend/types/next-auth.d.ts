import { type DefaultSession, type DefaultUser } from "next-auth";
import { type JWT as NextAuthJWT } from "next-auth/jwt";

declare module "next-auth" {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session extends DefaultSession {
    user: {
      id: string;
      role: string;
      phone?: string;
      accessToken?: string;
      permissions?: string[];
    } & DefaultSession["user"];
    accessToken?: string;
  }

  interface User extends DefaultUser {
    id: string;
    role: string;
    phone?: string;
    accessToken?: string;
    permissions?: string[];
  }
}

declare module "next-auth/jwt" {
  /** Returned by the `jwt` callback and `getToken`, when using JWT sessions */
  interface JWT extends NextAuthJWT {
    id: string;
    role: string;
    phone?: string;
    accessToken?: string;
    permissions?: string[];
  }
}