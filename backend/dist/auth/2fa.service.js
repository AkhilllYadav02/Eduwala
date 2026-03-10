"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TwoFactorService = void 0;
const common_1 = require("@nestjs/common");
const speakeasy = __importStar(require("speakeasy"));
const qrcode = __importStar(require("qrcode"));
const crypto = __importStar(require("crypto"));
let TwoFactorService = class TwoFactorService {
    generateSecret(email) {
        const secret = speakeasy.generateSecret({
            name: `EduWala (${email})`,
            issuer: 'EduWala',
        });
        return {
            secret: secret.base32,
            otpauth_url: secret.otpauth_url,
        };
    }
    async generateQRCode(secret, email) {
        const otpauth = speakeasy.otpauthURL({
            secret: secret,
            encoding: 'base32',
            label: `EduWala (${email})`,
            issuer: 'EduWala',
        });
        const qrCodeDataUrl = await qrcode.toDataURL(otpauth);
        return qrCodeDataUrl;
    }
    verifyToken(secret, token) {
        console.log('🔍 [2FA] Verifying token in service');
        console.log('   Secret:', secret);
        console.log('   Token:', token);
        try {
            const verified = speakeasy.totp.verify({
                secret: secret,
                encoding: 'base32',
                token: token,
                window: 4,
            });
            console.log('   Speakeasy result:', verified);
            return verified;
        }
        catch (error) {
            console.error('❌ [2FA] Speakeasy error:', error);
            return false;
        }
    }
    generateBackupCodes(count = 10) {
        const codes = [];
        for (let i = 0; i < count; i++) {
            const code = crypto.randomBytes(4).toString('hex').toUpperCase();
            codes.push(code);
        }
        return codes;
    }
    hashBackupCode(code) {
        return crypto.createHash('sha256').update(code).digest('hex');
    }
    verifyBackupCode(plainCode, hashedCode) {
        const hash = crypto.createHash('sha256').update(plainCode).digest('hex');
        return hash === hashedCode;
    }
    hashBackupCodes(codes) {
        return codes.map((code) => this.hashBackupCode(code));
    }
};
exports.TwoFactorService = TwoFactorService;
exports.TwoFactorService = TwoFactorService = __decorate([
    (0, common_1.Injectable)()
], TwoFactorService);
//# sourceMappingURL=2fa.service.js.map