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
exports.MockTestController = void 0;
const common_1 = require("@nestjs/common");
const mock_test_service_1 = require("./mock-test.service");
const public_decorator_1 = require("../auth/decorators/public.decorator");
let MockTestController = class MockTestController {
    mockTestService;
    constructor(mockTestService) {
        this.mockTestService = mockTestService;
    }
    generateTest(userId, topic, difficulty, count, duration) {
        return this.mockTestService.generateTest(userId, topic, difficulty, count ? Number(count) : undefined, duration ? Number(duration) : undefined);
    }
    submitTest(body) {
        return this.mockTestService.submitTest(body.userId, body.testId, body.answers);
    }
    getUserHistory(userId) {
        return this.mockTestService.getUserHistory(userId);
    }
    getAllResults() {
        return this.mockTestService.getAllResults();
    }
    updateRecommendation(id, body) {
        return this.mockTestService.updateRecommendation(id, body);
    }
    getTestAnalytics() {
        return this.mockTestService.getTestAnalytics();
    }
    getQuestionEffectiveness() {
        return this.mockTestService.getQuestionEffectiveness();
    }
    getHolisticAnalysis(userId) {
        return this.mockTestService.getUserHolisticAnalysis(userId);
    }
};
exports.MockTestController = MockTestController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('generate'),
    __param(0, (0, common_1.Query)('userId')),
    __param(1, (0, common_1.Query)('topic')),
    __param(2, (0, common_1.Query)('difficulty')),
    __param(3, (0, common_1.Query)('count')),
    __param(4, (0, common_1.Query)('duration')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "generateTest", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('submit'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "submitTest", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('history'),
    __param(0, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "getUserHistory", null);
__decorate([
    (0, common_1.Get)('all-results'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "getAllResults", null);
__decorate([
    (0, common_1.Patch)('recommendation/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "updateRecommendation", null);
__decorate([
    (0, common_1.Get)('analytics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "getTestAnalytics", null);
__decorate([
    (0, common_1.Get)('admin/question-effectiveness'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "getQuestionEffectiveness", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('holistic-analysis'),
    __param(0, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], MockTestController.prototype, "getHolisticAnalysis", null);
exports.MockTestController = MockTestController = __decorate([
    (0, common_1.Controller)('mock-test'),
    __metadata("design:paramtypes", [mock_test_service_1.MockTestService])
], MockTestController);
//# sourceMappingURL=mock-test.controller.js.map