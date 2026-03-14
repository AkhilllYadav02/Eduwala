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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiConfigService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let AiConfigService = class AiConfigService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createAiConfigDto) {
        return this.prisma.aIConfig.create({
            data: createAiConfigDto,
        });
    }
    async findAll() {
        return this.prisma.aIConfig.findMany();
    }
    async findOne(key) {
        return this.prisma.aIConfig.findUnique({
            where: { key },
        });
    }
    async update(key, updateAiConfigDto) {
        return this.prisma.aIConfig.update({
            where: { key },
            data: updateAiConfigDto,
        });
    }
    async remove(key) {
        return this.prisma.aIConfig.delete({
            where: { key },
        });
    }
};
exports.AiConfigService = AiConfigService;
exports.AiConfigService = AiConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AiConfigService);
//# sourceMappingURL=ai-config.service.js.map