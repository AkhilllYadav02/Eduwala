"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudyAbroadModule = void 0;
const common_1 = require("@nestjs/common");
const study_abroad_service_1 = require("./study-abroad.service");
const study_abroad_controller_1 = require("./study-abroad.controller");
const prisma_module_1 = require("../prisma.module");
const audit_module_1 = require("../audit/audit.module");
let StudyAbroadModule = class StudyAbroadModule {
};
exports.StudyAbroadModule = StudyAbroadModule;
exports.StudyAbroadModule = StudyAbroadModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, audit_module_1.AuditModule],
        providers: [study_abroad_service_1.StudyAbroadService],
        controllers: [study_abroad_controller_1.StudyAbroadController],
        exports: [study_abroad_service_1.StudyAbroadService],
    })
], StudyAbroadModule);
//# sourceMappingURL=study-abroad.module.js.map