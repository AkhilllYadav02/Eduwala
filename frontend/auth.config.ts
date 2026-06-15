import { NextAuthOptions, Session, User, Account } from "next-auth";
import { type JWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4000";

export const authConfig: NextAuthOptions = {
    providers: [
        // ── Student login: Phone + OTP
        Credentials({
            id: "otp-login",
            name: "OTP Login",
            credentials: {
                phone: { label: "Phone", type: "text" },
                code: { label: "Code", type: "text" },
            },
            async authorize(credentials) {
                try {
                    const response = await fetch(`${API_URL}/auth/student/verify-otp`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            phone: credentials?.phone,
                            code: credentials?.code,
                        }),
                    });

                    if (!response.ok) {
                        console.error("[OTP] Verification failed:", response.status);
                        return null;
                    }

                    const data = await response.json();
                    const { user, access_token } = data;

                    if (user && access_token) {
                        return {
                            ...user,
                            accessToken: access_token,
                        };
                    }
                    return null;
                } catch (err) {
                    console.error("[OTP] authorize error:", err);
                    return null;
                }
            },
        }),

        // ── Unified login: Email + Password (Students & Staff)
        Credentials({
            id: "credentials",
            name: "Email & Password",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                try {
                    // Check if we have an accessToken (from 2FA flow)
                    if ((credentials as any)?.accessToken) {
                        try {
                            const response = await fetch(`${API_URL}/auth/me`, {
                                method: "GET",
                                headers: {
                                    Authorization: `Bearer ${(credentials as any).accessToken}`,
                                },
                            });
                            if (response.ok) {
                                const user = await response.json();
                                return {
                                    ...user,
                                    accessToken: (credentials as any).accessToken,
                                };
                            }
                        } catch (e) {
                            console.error("Error validating token:", e);
                        }
                        return null;
                    }

                    const response = await fetch(`${API_URL}/auth/login`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            email: credentials?.email,
                            password: credentials?.password,
                        }),
                    });

                    if (!response.ok) {
                        console.error("[Staff] Login failed:", response.status);
                        return null;
                    }

                    const data = await response.json();
                    if (data.requiresTwoFactor) return null;

                    const { user, access_token } = data;
                    if (user && access_token) {
                        return { ...user, accessToken: access_token };
                    }
                    return null;
                } catch (error) {
                    console.error("[Staff] authorize error:", error);
                    return null;
                }
            },
        }),

        // ── Google login: Restricted to STUDENT role
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            profile(profile) {
                return {
                    id: profile.sub,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    role: "STUDENT", // Default to STUDENT for Google logins
                };
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === "google") {
                try {
                    // Send info to backend to create user if doesn't exist
                    const response = await fetch(`${API_URL}/auth/google-callback`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            email: user.email,
                            name: user.name,
                            image: user.image,
                            googleId: user.id,
                        }),
                    });

                    if (response.ok) {
                        const data = await response.json();
                        // Attach accessToken to the user object so it can be picked up by the jwt callback
                        (user as any).accessToken = data.access_token;
                        (user as any).role = data.user.role;
                        user.id = data.user.id;
                        return true;
                    }
                    console.error("[Google Auth] Backend callback failed:", response.status);
                    return false;
                } catch (error) {
                    console.error("[Google Auth] signIn callback error:", error);
                    return false;
                }
            }
            return true;
        },
        async jwt({ token, user, trigger, session }) {
            // Apply updates from `update()` calls from the frontend
            if (trigger === "update" && session?.image) {
                token.image = session.image;
            }

            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.phone = user.phone;
                token.image = user.image;
                token.accessToken = user.accessToken;
                // If permissions are provided at login, use them.
                // Otherwise, this will be undefined, and we'll fetch them below.
                token.permissions = user.permissions;
            }

            // Fetch permissions if they are not already in the token.
            // This runs once after login if permissions aren't in the initial user object.
            if (token.accessToken && token.permissions === undefined) {
                try {
                    const res = await fetch(`${API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token.accessToken}` },
                    });
                    
                    if (res.ok) {
                        const contentType = res.headers.get("content-type");
                        if (contentType && contentType.includes("application/json")) {
                            const me = await res.json();
                            token.permissions = me.permissions || [];
                        } else {
                            console.error("[JWT Callback] Expected JSON from /auth/me, but got:", contentType);
                            token.permissions = [];
                        }
                    } else {
                        // On failure, set to empty array to prevent repeated fetches.
                        token.permissions = [];
                    }
                } catch (error) {
                    console.error("[JWT Callback] error fetching permissions:", error);
                    // On network error, also set to empty array.
                    token.permissions = [];
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id;
                session.user.role = token.role;
                session.user.phone = token.phone;
                session.user.image = token.image as string;
                session.user.accessToken = token.accessToken;
                session.user.permissions = token.permissions || [];
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
        error: "/login",
    },
    session: {
        strategy: "jwt",
    },
    secret: process.env.NEXTAUTH_SECRET,
};