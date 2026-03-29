"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Copy, Download, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";

interface TwoFactorSetupProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSetupComplete: () => void;
}

type SetupStep = "qrcode" | "verify" | "complete";

export function TwoFactorSetup({ isOpen, onOpenChange, onSetupComplete }: TwoFactorSetupProps) {
    const [step, setStep] = useState<SetupStep>("qrcode");
    const [isLoading, setIsLoading] = useState(false);
    const [secret, setSecret] = useState("");
    const [qrCode, setQrCode] = useState("");
    const [backupCodes, setBackupCodes] = useState<string[]>([]);
    const [verificationCode, setVerificationCode] = useState("");
    const [error, setError] = useState("");
    const [backupCodesCopied, setBackupCodesCopied] = useState(false);

    const handleInitiateSetup = async () => {
        setIsLoading(true);
        setError("");
        try {
            const data = await adminService.setup2FA();
            setSecret(data.secret);
            setQrCode(data.qrCode);
            setBackupCodes(data.backupCodes);
            setStep("verify");
        } catch (err: any) {
            setError(err.message || "Failed to setup 2FA");
            toast.error("Failed to initiate 2FA setup");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifySetup = async () => {
        if (verificationCode.length < 6) {
            setError("Please enter a 6-digit code");
            return;
        }

        setIsLoading(true);
        setError("");
    const getErrorMessage = (error: any) => {
        if (error?.response?.data?.message) {
            return error.response.data.message;
        }
        if (error?.message) {
            return error.message;
        }
        return "Verification failed";
    };

    try {
        await adminService.verify2FASetup(
            verificationCode.replace(/\s/g, ""),
            backupCodes
        );
        toast.success("Two-factor authentication enabled successfully!");
        setStep("complete");
    } catch (err: any) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
        toast.error(errorMessage);
    } finally {
        setIsLoading(false);
    }
    };

    const copyBackupCodes = () => {
        const text = backupCodes.join("\n");
        navigator.clipboard.writeText(text);
        setBackupCodesCopied(true);
        toast.success("Backup codes copied to clipboard");
        setTimeout(() => setBackupCodesCopied(false), 2000);
    };

    const downloadBackupCodes = () => {
        const text = `Two-Factor Authentication Backup Codes\n\n${backupCodes.join("\n")}\n\nStore these codes in a safe place. Each code can only be used once.`;
        const blob = new Blob([text], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "2fa-backup-codes.txt";
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Backup codes downloaded");
    };

    const handleClose = () => {
        if (step === "complete") {
            onSetupComplete();
        }
        onOpenChange(false);
        // Reset state
        setStep("qrcode");
        setSecret("");
        setQrCode("");
        setBackupCodes([]);
        setVerificationCode("");
        setError("");
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Enable Two-Factor Authentication</DialogTitle>
                    <DialogDescription>
                        Secure your account with an additional verification step
                    </DialogDescription>
                </DialogHeader>

                {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {step === "qrcode" && (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-gray-700">
                                You&apos;ll need an authenticator app like Google Authenticator, Microsoft Authenticator, or Authy.
                            </p>
                        </div>
                        <Button
                            onClick={handleInitiateSetup}
                            disabled={isLoading}
                            className="w-full"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Setting up...
                                </>
                            ) : (
                                "Start Setup"
                            )}
                        </Button>
                    </div>
                )}

                {step === "verify" && (
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium mb-3">1. Scan this QR code with your authenticator app:</p>
                            {qrCode && (
                                <div className="flex justify-center p-4 bg-gray-50 rounded-lg">
                                    <Image src={qrCode} alt="2FA QR Code" width={192} height={192} />
                                </div>
                            )}
                        </div>

                        <div>
                            <p className="text-sm font-medium mb-2">Or enter manually:</p>
                            <code className="block bg-gray-100 p-3 rounded text-sm font-mono text-center break-all">
                                {secret}
                            </code>
                        </div>

                        <div>
                            <label className="text-sm font-medium">2. Enter the 6-digit code:</label>
                            <Input
                                type="text"
                                placeholder="000000"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                maxLength={6}
                                className="mt-2 font-mono text-center text-lg tracking-widest"
                                disabled={isLoading}
                            />
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm font-medium">3. Save backup codes:</p>
                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg max-h-32 overflow-y-auto">
                                {backupCodes.map((code, idx) => (
                                    <code key={idx} className="block font-mono text-xs py-0.5">
                                        {code}
                                    </code>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={copyBackupCodes}
                                    className="flex-1"
                                >
                                    <Copy className="h-4 w-4 mr-2" />
                                    {backupCodesCopied ? "Copied!" : "Copy"}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={downloadBackupCodes}
                                    className="flex-1"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                </Button>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleVerifySetup}
                                disabled={isLoading || verificationCode.length < 6}
                                className="flex-1"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    "Verify & Enable"
                                )}
                            </Button>
                        </div>
                    </div>
                )}

                {step === "complete" && (
                    <div className="space-y-4 text-center">
                        <div className="flex justify-center">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Setup Complete!</h3>
                            <p className="text-sm text-gray-600 mt-2">
                                Your account is now protected with two-factor authentication.
                            </p>
                        </div>
                        <Button onClick={handleClose} className="w-full">
                            Close
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
