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
exports.TrafficController = void 0;
const common_1 = require("@nestjs/common");
const traffic_service_1 = require("./traffic.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const permissions_guard_1 = require("../auth/guards/permissions.guard");
const permissions_decorator_1 = require("../auth/decorators/permissions.decorator");
let TrafficController = class TrafficController {
    trafficService;
    constructor(trafficService) {
        this.trafficService = trafficService;
    }
    async getTrafficSources() {
        return this.trafficService.getTrafficSourceMetrics();
    }
    async getTrafficTrends() {
        return this.trafficService.getTrafficTrends();
    }
};
exports.TrafficController = TrafficController;
__decorate([
    (0, common_1.Get)('sources'),
    (0, permissions_decorator_1.RequirePermissions)('view:traffic_source'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TrafficController.prototype, "getTrafficSources", null);
__decorate([
    (0, common_1.Get)('trends'),
    (0, permissions_decorator_1.RequirePermissions)('view:traffic_source'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TrafficController.prototype, "getTrafficTrends", null);
exports.TrafficController = TrafficController = __decorate([
    (0, common_1.Controller)('traffic'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [traffic_service_1.TrafficService])
], TrafficController);
//# sourceMappingURL=traffic.controller.js.map