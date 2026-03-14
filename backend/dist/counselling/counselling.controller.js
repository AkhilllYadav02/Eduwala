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
exports.CounsellingController = void 0;
const common_1 = require("@nestjs/common");
const counselling_service_1 = require("./counselling.service");
let CounsellingController = class CounsellingController {
    counsellingService;
    constructor(counsellingService) {
        this.counsellingService = counsellingService;
    }
    create(createCounsellorDto) {
        return this.counsellingService.create(createCounsellorDto);
    }
    findAll() {
        return this.counsellingService.findAll();
    }
    getCounsellorPerformance() {
        return this.counsellingService.getCounsellorPerformance();
    }
    remove(id) {
        return this.counsellingService.remove(id);
    }
};
exports.CounsellingController = CounsellingController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], CounsellingController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CounsellingController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('admin/performance'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], CounsellingController.prototype, "getCounsellorPerformance", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CounsellingController.prototype, "remove", null);
exports.CounsellingController = CounsellingController = __decorate([
    (0, common_1.Controller)('counselling'),
    __metadata("design:paramtypes", [counselling_service_1.CounsellingService])
], CounsellingController);
//# sourceMappingURL=counselling.controller.js.map