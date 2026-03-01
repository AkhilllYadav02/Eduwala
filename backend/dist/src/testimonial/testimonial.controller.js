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
exports.TestimonialController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const public_decorator_1 = require("../auth/decorators/public.decorator");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const create_testimonial_dto_1 = require("./dto/create-testimonial.dto");
const update_testimonial_status_dto_1 = require("./dto/update-testimonial-status.dto");
const testimonial_service_1 = require("./testimonial.service");
const ADMIN_ROLES = [
    client_1.Role.ADMIN,
    client_1.Role.SUPER_ADMIN,
    client_1.Role.ACADEMIC_ADMIN,
    client_1.Role.MARKETING_MANAGER,
    client_1.Role.SALES_TEAM,
    client_1.Role.SUPPORT_TEAM,
];
let TestimonialController = class TestimonialController {
    testimonialService;
    constructor(testimonialService) {
        this.testimonialService = testimonialService;
    }
    getApprovedPublic() {
        return this.testimonialService.getApprovedPublic();
    }
    create(req, dto) {
        return this.testimonialService.create(req.user.id, dto);
    }
    getMine(req) {
        return this.testimonialService.getMine(req.user.id);
    }
    getForAdmin(status) {
        return this.testimonialService.getForAdmin(status);
    }
    updateStatus(req, dto, id) {
        return this.testimonialService.updateStatus(id, dto, req.user.id);
    }
};
exports.TestimonialController = TestimonialController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('public'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], TestimonialController.prototype, "getApprovedPublic", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.STUDENT),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_testimonial_dto_1.CreateTestimonialDto]),
    __metadata("design:returntype", void 0)
], TestimonialController.prototype, "create", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.STUDENT),
    (0, common_1.Get)('mine'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TestimonialController.prototype, "getMine", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(...ADMIN_ROLES),
    (0, common_1.Get)('admin'),
    __param(0, (0, common_1.Query)('status', new common_1.ParseEnumPipe(client_1.TestimonialStatus, { optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TestimonialController.prototype, "getForAdmin", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(...ADMIN_ROLES),
    (0, common_1.Patch)('admin/:id/status'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_testimonial_status_dto_1.UpdateTestimonialStatusDto, String]),
    __metadata("design:returntype", void 0)
], TestimonialController.prototype, "updateStatus", null);
exports.TestimonialController = TestimonialController = __decorate([
    (0, common_1.Controller)('testimonials'),
    __metadata("design:paramtypes", [testimonial_service_1.TestimonialService])
], TestimonialController);
//# sourceMappingURL=testimonial.controller.js.map