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
exports.UpdateSubscriberStatusDto = exports.AddSubscriberDto = exports.SendNewsletterDto = exports.SubscribeNewsletterDto = void 0;
const class_validator_1 = require("class-validator");
class SubscribeNewsletterDto {
    email;
}
exports.SubscribeNewsletterDto = SubscribeNewsletterDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], SubscribeNewsletterDto.prototype, "email", void 0);
class SendNewsletterDto {
    subject;
    content;
}
exports.SendNewsletterDto = SendNewsletterDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], SendNewsletterDto.prototype, "subject", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendNewsletterDto.prototype, "content", void 0);
class AddSubscriberDto {
    email;
}
exports.AddSubscriberDto = AddSubscriberDto;
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], AddSubscriberDto.prototype, "email", void 0);
class UpdateSubscriberStatusDto {
    isActive;
}
exports.UpdateSubscriberStatusDto = UpdateSubscriberStatusDto;
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateSubscriberStatusDto.prototype, "isActive", void 0);
//# sourceMappingURL=newsletter.dto.js.map