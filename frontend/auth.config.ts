import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default {
    providers: [
        Credentials({
            id: "otp-login",
            name: "OTPLogin",
            credentials: {
                phone: { label: "Phone", type: "text" },
                code: { label: "Code", type: "text" },
            },
            async authorize(credentials) {
                // This will be handled in the main auth.ts file
                return null;
            }
        }),
        Credentials({
            async authorize(credentials) {
                try {
                    // Check if we have an accessToken (from 2FA flow)
                    if (credentials?.accessToken) {
                        try {
                            const response = await fetch(`${API_URL}/auth/me`, {
                                method: 'GET',
                                headers: {
                                    'Authorization': `Bearer ${credentials.accessToken}`
                                }
                            });

                            if (response.ok) {
                                const user = await response.json();
                                return {
                                    ...user,
                                    accessToken: credentials.accessToken,
                                };
                            }
                        } catch (e) {
                            console.error('Error validating token:', e);
                        }
                        return null;
                    }

                    // Standard login flow
                    console.log('🔐 [FRONTEND] Attempting login with:', {
                        email: credentials?.email,
                        hasPassword: !!credentials?.password,
                        apiUrl: `${API_URL}/auth/login`
                    });

                    const response = await fetch(`${API_URL}/auth/login`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            email: credentials?.email,
                            password: credentials?.password,
                        }),
                    });

                    console.log('📡 [FRONTEND] Response status:', response.status);

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('❌ [FRONTEND] Login failed:', {
                            status: response.status,
                            statusText: response.statusText,
                            error: errorText
                        });
                        return null;
                    }

                    const data = await response.json();

                    // If 2FA is required, we can't login yet
                    // The component should handle this
                    if (data.requiresTwoFactor) {
                        return null;
                    }

                    console.log('✅ [FRONTEND] Login response data:', {
                        hasUser: !!data.user,
                        hasAccessToken: !!data.access_token,
                        userEmail: data.user?.email,
                        userRole: data.user?.role
                    });

                    const { user, access_token } = data;

                    if (user && access_token) {
                        return {
                            ...user,
                            accessToken: access_token,
                        };
                    }
                    return null;
                } catch (error) {
                    console.error("❌ [FRONTEND] Auth authorize error:", error);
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
                token.accessToken = (user as any).accessToken;
                token.permissions = (user as any).permissions || [];
            }
            // If token lacks permissions (e.g. older sessions), re-fetch from /auth/me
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