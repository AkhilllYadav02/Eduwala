"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const mock_test_module_1 = require("./mock-test/mock-test.module");
const admin_module_1 = require("./admin/admin.module");
const course_module_1 = require("./course/course.module");
const ai_config_module_1 = require("./ai-config/ai-config.module");
const video_library_module_1 = require("./video-library/video-library.module");
const payment_module_1 = require("./payment/payment.module");
const coupon_module_1 = require("./coupon/coupon.module");
const counselling_module_1 = require("./counselling/counselling.module");
const cms_module_1 = require("./cms/cms.module");
const analytics_module_1 = require("./analytics/analytics.module");
const settings_module_1 = require("./settings/settings.module");
const ai_module_1 = require("./ai/ai.module");
const users_module_1 = require("./users/users.module");
const auth_module_1 = require("./auth/auth.module");
const jwt_auth_guard_1 = require("./auth/guards/jwt-auth.guard");
const audit_module_1 = require("./audit/audit.module");
const prisma_module_1 = require("./prisma.module");
const study_abroad_module_1 = require("./study-abroad/study-abroad.module");
const traffic_module_1 = require("./traffic/traffic.module");
const contact_module_1 = require("./contact/contact.module");
const testimonial_module_1 = require("./testimonial/testimonial.module");
const course_inquiry_module_1 = require("./course-inquiry/course-inquiry.module");
const config_1 = require("@nestjs/config");
const mailer_module_1 = require("./mailer/mailer.module");
const newsletter_module_1 = require("./newsletter/newsletter.module");
const blog_module_1 = require("./blog/blog.module");
const upload_module_1 = require("./upload/upload.module");
const category_module_1 = require("./category/category.module");
const course_section_module_1 = require("./course-section/course-section.module");
const roles_module_1 = require("./roles/roles.module");
const integrations_module_1 = require("./integrations/integrations.module");
const serve_static_1 = require("@nestjs/serve-static");
const path_1 = require("path");
const throttler_1 = require("@nestjs/throttler");
const typeorm_1 = require("@nestjs/typeorm");
const integration_entity_1 = require("./admin/entities/integration.entity");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                useFactory: () => {
                    const databaseUrl = process.env.DATABASE_URL;
                    if (!databaseUrl) {
                        throw new Error('DATABASE_URL is not set in your environment variables.');
                    }
                    const url = new URL(databaseUrl);
                    return {
                        type: 'postgres',
                        host: url.hostname,
                        port: parseInt(url.port, 10) || 5432,
                        username: url.username,
                        password: url.password,
                        database: url.pathname.slice(1),
                        entities: [integration_entity_1.Integration],
                        synchronize: true,
                    };
                },
            }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 1000 }]),
            mock_test_module_1.MockTestModule,
            admin_module_1.AdminModule,
            course_module_1.CourseModule,
            ai_config_module_1.AiConfigModule,
            video_library_module_1.VideoLibraryModule,
            payment_module_1.PaymentModule,
            coupon_module_1.CouponModule,
            counselling_module_1.CounsellingModule,
            cms_module_1.CmsModule,
            analytics_module_1.AnalyticsModule,
            settings_module_1.SettingsModule,
            ai_module_1.AiModule,
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            mailer_module_1.MailerModule,
            newsletter_module_1.NewsletterModule,
            blog_module_1.BlogModule,
            study_abroad_module_1.StudyAbroadModule,
            traffic_module_1.TrafficModule,
            audit_module_1.AuditModule,
            prisma_module_1.PrismaModule,
            contact_module_1.ContactModule,
            testimonial_module_1.TestimonialModule,
            upload_module_1.UploadModule,
            category_module_1.CategoryModule,
            course_section_module_1.CourseSectionModule,
            roles_module_1.RolesModule,
            integrations_module_1.IntegrationsModule,
            course_inquiry_module_1.CourseInquiryModule,
            serve_static_1.ServeStaticModule.forRoot({
                rootPath: (0, path_1.join)(process.cwd(), 'public'),
                serveRoot: '/',
            }),
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            app_service_1.AppService,
            {
                provide: core_1.APP_GUARD,
                useClass: jwt_auth_guard_1.JwtAuthGuard,
            },
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map