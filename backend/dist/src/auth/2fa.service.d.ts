export declare class TwoFactorService {
    generateSecret(email: string): {
        secret: string;
        otpauth_url: string;
    };
    generateQRCode(secret: string, email: string): Promise<string>;
    verifyToken(secret: string, token: string): boolean;
    generateBackupCodes(count?: number): string[];
    hashBackupCode(code: string): string;
    verifyBackupCode(plainCode: string, hashedCode: string): boolean;
    hashBackupCodes(codes: string[]): string[];
}
