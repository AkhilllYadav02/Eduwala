import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default {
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

        // ── Staff login: Email + Password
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
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = (user as any).id;
                token.role = (user as any).role;
                token.phone = (user as any).phone;
                token.accessToken = (user as any).accessToken;
                token.permissions = (user as any).permissions || [];
            }
            if (token.accessToken && !token.permissions) {
                try {
                    const res = await fetch(`${API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token.accessToken}` },
                    });
                    if (res.ok) {
                        const me = await res.json();
                        token.permissions = me.permissions || [];
                    }
                } catch {
                    token.permissions = [];
                }
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                (session.user as any).id = token.id;
                (session.user as any).role = token.role;
                (session.user as any).phone = token.phone;
                (session.user as any).accessToken = token.accessToken;
                (session.user as any).permissions = token.permissions || [];
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    session: {
        strategy: "jwt",
    },
} satisfies NextAuthConfig;