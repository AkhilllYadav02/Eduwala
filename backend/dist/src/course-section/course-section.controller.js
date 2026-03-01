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
exports.CourseSectionController = void 0;
const common_1 = require("@nestjs/common");
const course_section_service_1 = require("./course-section.service");
const course_section_dto_1 = require("./course-section.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
let CourseSectionController = class CourseSectionController {
    sectionService;
    constructor(sectionService) {
        this.sectionService = sectionService;
    }
    getSections(courseId) {
        return this.sectionService.findSectionsByCourse(courseId);
    }
    getSection(id) {
        return this.sectionService.findSectionById(id);
    }
    createSection(dto) {
        return this.sectionService.createSection(dto);
    }
    updateSection(id, dto) {
        return this.sectionService.updateSection(id, dto);
    }
    removeSection(id) {
        return this.sectionService.removeSection(id);
    }
    getLessons(sectionId) {
        return this.sectionService.findLessonsBySection(sectionId);
    }
    getLesson(id) {
        return this.sectionService.findLessonById(id);
    }
    createLesson(dto) {
        return this.sectionService.createLesson(dto);
    }
    updateLesson(id, dto) {
        return this.sectionService.updateLesson(id, dto);
    }
    removeLesson(id) {
        return this.sectionService.removeLesson(id);
    }
};
exports.CourseSectionController = CourseSectionController;
__decorate([
    (0, common_1.Get)('courses/:courseId/sections'),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "getSections", null);
__decorate([
    (0, common_1.Get)('sections/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "getSection", null);
__decorate([
    (0, common_1.Post)('sections'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [course_section_dto_1.CreateCourseSectionDto]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "createSection", null);
__decorate([
    (0, common_1.Patch)('sections/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, course_section_dto_1.UpdateCourseSectionDto]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "updateSection", null);
__decorate([
    (0, common_1.Delete)('sections/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "removeSection", null);
__decorate([
    (0, common_1.Get)('sections/:sectionId/lessons'),
    __param(0, (0, common_1.Param)('sectionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "getLessons", null);
__decorate([
    (0, common_1.Get)('lessons/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "getLesson", null);
__decorate([
    (0, common_1.Post)('lessons'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [course_section_dto_1.CreateLessonDto]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "createLesson", null);
__decorate([
    (0, common_1.Patch)('lessons/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, course_section_dto_1.UpdateLessonDto]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "updateLesson", null);
__decorate([
    (0, common_1.Delete)('lessons/:id'),
    (0, permissions_decorator_1.RequirePermissions)('manage:courses'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CourseSectionController.prototype, "removeLesson", null);
exports.CourseSectionController = CourseSectionController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN'),
    (0, permissions_decorator_1.RequirePermissions)('view:courses'),
    __metadata("design:paramtypes", [course_section_service_1.CourseSectionService])
], CourseSectionController);
//# sourceMappingURL=course-section.controller.js.map