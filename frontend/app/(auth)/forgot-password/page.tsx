"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo.png";
import { motion } from "framer-motion";
import { fadeInUp } from "@/lib/animations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import axios from "axios";

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email") as string;

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            await axios.post(`${API_URL}/auth/forgot-password`, { email });

            toast.success("Password reset link sent to your email.");
            setIsSuccess(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-gray-100 p-4">
            <motion.div
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                className="w-full max-w-sm space-y-6"
            >
                <div className="space-y-2 text-center">
                    <Link href="/" className="inline-block">
                        <Image
                            src={logo}
                            alt="EduWala"
                            width={150}
                            height={50}
                            className="object-contain"
                        />
                    </Link>
                    <h1 className="text-3xl font-bold">Forgot Password</h1>
                    <p className="text-gray-500">
                        {isSuccess
                            ? "Check your email for a link to reset your password."
                            : "Enter your email to receive a password reset link."}
                    </p>
                </div>
                <Card>
                    <CardContent className="pt-6">
                        {isSuccess ? (
                            <div className="text-center">
                                <p>
                                    If you don't see the email, please check your spam folder.
                                </p>
                                <Button asChild className="mt-4">
                                    <Link href="/login">Back to Login</Link>
                                </Button>
                            </div>
                        ) : (
                            <form onSubmit={onSubmit}>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="name@example.com"
                                            required
                                        />
                                    </div>
                                    <Button type="submit" className="w-full" disabled={isLoading}>
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            "Send Reset Link"
                                        )}
                                    </Button>
                                </div>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter>
                        <Button variant="link" asChild className="w-full">
                            <Link href="/login">Remember your password?</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </div>
    );
}