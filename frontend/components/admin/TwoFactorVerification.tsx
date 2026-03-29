"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface TwoFactorVerificationProps {
    tempToken?: string;
    email: string;
    callbackUrl?: string;
    onVerificationComplete?: (accessToken: string, user: any) => void;
    onCancel?: () => void;
}

function TwoFactorVerification({
    tempToken,
    email,
    callbackUrl,
    onVerificationComplete,
    onCancel,
}: TwoFactorVerificationProps) {
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [useBackupCode, setUseBackupCode] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!code || code.length < 6) {
            setError("Please enter a valid code");
            return;
        }

        if (!tempToken) {
            const message = "Verification session expired. Please go back and try again.";
            setError(message);
            toast.error(message);
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/auth/2fa/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tempToken,
                    code: code.trim().replace(/\s/g, ""),
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Invalid verification code");
            }

            const data = await response.json();
            toast.success("Verification successful!");
            if (onVerificationComplete) {
                onVerificationComplete(data.access_token, data.user);
            } else if (callbackUrl) {
                window.location.href = callbackUrl;
            }
        } catch (err: any) {
            setError(err.message || "Verification failed. Please try again.");
            toast.error(err.message || "Verification failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Two-Factor Authentication</CardTitle>
                <CardDescription>
                    Enter the 6-digit code from your authenticator app
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-md">
                            <AlertCircle className="h-4 w-4" />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    <div>
                        <label className="text-sm font-medium">
                            {useBackupCode ? "Backup Code" : "Authentication Code"}
                        </label>
                        <Input
                            type="text"
                            placeholder={useBackupCode ? "XXXXXXXX" : "000000"}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            maxLength={useBackupCode ? 8 : 6}
                            className="mt-2 font-mono text-center text-lg tracking-widest"
                            disabled={isLoading}
                            autoFocus
                        />
                        <p className="text-xs text-gray-500 mt-2">
                            Signed in as: <span className="font-medium">{email}</span>
                        </p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Button
                            type="submit"
                            disabled={isLoading || code.length < 6}
                            className="w-full"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                "Verify"
                            )}
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                                setUseBackupCode(!useBackupCode);
                                setCode("");
                                setError("");
                            }}
                            className="w-full text-sm"
                        >
                            {useBackupCode
                                ? "Use authenticator code instead"
                                : "Use backup code instead"}
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                if (onCancel) onCancel();
                                else if (callbackUrl) window.location.href = callbackUrl;
                            }}
                            disabled={isLoading}
                            className="w-full"
                        >
                            Cancel
                        </Button>
                    </div>

                    <p className="text-xs text-center text-gray-500">
                        This code will expire in 5 minutes
                    </p>
                </form>
            </CardContent>
        </Card>
    );
}

export default TwoFactorVerification;
export { TwoFactorVerification };
