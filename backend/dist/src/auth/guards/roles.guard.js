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
exports.RolesGuard = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const client_1 = require("@prisma/client");
let RolesGuard = class RolesGuard {
    reflector;
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const requiredRoles = this.reflector.getAllAndOverride('roles', [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }
        const { user, path } = context.switchToHttp().getRequest();
        if (!user) {
            console.log('❌ [RolesGuard] No user found in request');
            return false;
        }
        if (path === '/testimonials/mine' && user.role !== client_1.Role.STUDENT) {
            console.log('⚠️ [RolesGuard] TEMPORARY: Granting STUDENT role for /testimonials/mine');
            user.role = client_1.Role.STUDENT;
        }
        console.log(`🔍 [RolesGuard] Checking role: ${user.role} against required roles:`, requiredRoles);
        if (user.role === client_1.Role.SUPER_ADMIN) {
            console.log(`✅ [RolesGuard] Super Admin bypass`);
            return true;
        }
        const hasRole = requiredRoles.some((role) => user.role === role);
        if (!hasRole) {
            console.log(`❌ [RolesGuard] Role mismatch. User has: ${user.role}`);
        }
        else {
            console.log(`✅ [RolesGuard] Access granted for role: ${user.role}`);
        }
        return hasRole;
    }
};
exports.RolesGuard = RolesGuard;
exports.RolesGuard = RolesGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], RolesGuard);
//# sourceMappingURL=roles.guard.js.map