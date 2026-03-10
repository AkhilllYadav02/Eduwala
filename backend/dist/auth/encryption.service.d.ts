import { OnModuleInit } from '@nestjs/common';
export declare class EncryptionService implements OnModuleInit {
    private readonly algorithm;
    private key;
    private iv;
    onModuleInit(): void;
    encrypt(text: string): string;
    decrypt(encryptedText: string): string;
}
