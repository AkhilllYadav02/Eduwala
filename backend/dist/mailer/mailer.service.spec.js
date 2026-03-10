"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const mailer_service_1 = require("./mailer.service");
describe('MailerService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [mailer_service_1.MailerService],
        }).compile();
        service = module.get(mailer_service_1.MailerService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
//# sourceMappingURL=mailer.service.spec.js.map