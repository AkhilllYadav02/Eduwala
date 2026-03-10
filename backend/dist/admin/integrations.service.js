"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegrationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const integration_entity_1 = require("./entities/integration.entity");
const encryption_service_1 = require("../auth/encryption.service");
let IntegrationsService = class IntegrationsService {
    integrationRepository;
    encryptionService;
    constructor(integrationRepository, encryptionService) {
        this.integrationRepository = integrationRepository;
        this.encryptionService = encryptionService;
    }
    async getIntegrations() {
        const integrations = await this.integrationRepository.find();
        const decryptedIntegrations = {};
        const keys = ['razorpay_id', 'razorpay_secret', 'email_host', 'email_port', 'email_user', 'email_pass', 'openrouter_api_key'];
        keys.forEach(key => decryptedIntegrations[key] = '');
        for (const integration of integrations) {
            if (integration.value) {
                try {
                    decryptedIntegrations[integration.name] = this.encryptionService.decrypt(integration.value);
                }
                catch (e) {
                    console.error(`Failed to decrypt ${integration.name}`, e);
                    decryptedIntegrations[integration.name] = 'DECRYPTION_ERROR';
                }
            }
        }
        return decryptedIntegrations;
    }
    async updateIntegrations(dto) {
        const toUpdate = [
            { name: 'razorpay_id', value: dto.razorpay_id },
            { name: 'razorpay_secret', value: dto.razorpay_secret },
            { name: 'email_host', value: dto.email_host },
            { name: 'email_port', value: dto.email_port },
            { name: 'email_user', value: dto.email_user },
            { name: 'email_pass', value: dto.email_pass },
            { name: 'openrouter_api_key', value: dto.openrouter_api_key },
        ];
        for (const item of toUpdate) {
            if (item.value) {
                const encryptedValue = this.encryptionService.encrypt(item.value);
                await this.integrationRepository.save({ name: item.name, value: encryptedValue });
            }
        }
        return { message: 'Integrations updated successfully' };
    }
};
exports.IntegrationsService = IntegrationsService;
exports.IntegrationsService = IntegrationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(integration_entity_1.Integration)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        encryption_service_1.EncryptionService])
], IntegrationsService);
//# sourceMappingURL=integrations.service.js.map