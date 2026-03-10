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
exports.AiConfigController = void 0;
const common_1 = require("@nestjs/common");
const ai_config_service_1 = require("./ai-config.service");
let AiConfigController = class AiConfigController {
    aiConfigService;
    constructor(aiConfigService) {
        this.aiConfigService = aiConfigService;
    }
    create(createAiConfigDto) {
        return this.aiConfigService.create(createAiConfigDto);
    }
    findAll() {
        return this.aiConfigService.findAll();
    }
    findOne(key) {
        return this.aiConfigService.findOne(key);
    }
    update(key, updateAiConfigDto) {
        return this.aiConfigService.update(key, updateAiConfigDto);
    }
    remove(key) {
        return this.aiConfigService.remove(key);
    }
};
exports.AiConfigController = AiConfigController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AiConfigController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AiConfigController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':key'),
    __param(0, (0, common_1.Param)('key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiConfigController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':key'),
    __param(0, (0, common_1.Param)('key')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AiConfigController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':key'),
    __param(0, (0, common_1.Param)('key')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AiConfigController.prototype, "remove", null);
exports.AiConfigController = AiConfigController = __decorate([
    (0, common_1.Controller)('ai-config'),
    __metadata("design:paramtypes", [ai_config_service_1.AiConfigService])
], AiConfigController);
//# sourceMappingURL=ai-config.controller.js.map