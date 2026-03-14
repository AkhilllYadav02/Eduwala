import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MockTestModule } from './mock-test/mock-test.module';
import { AdminModule } from './admin/admin.module';
import { CourseModule } from './course/course.module';
import { AiConfigModule } from './ai-config/ai-config.module';
import { VideoLibraryModule } from './video-library/video-library.module';
import { PaymentModule } from './payment/payment.module';
import { CouponModule } from './coupon/coupon.module';
import { CounsellingModule } from './counselling/counselling.module';
import { CmsModule } from './cms/cms.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SettingsModule } from './settings/settings.module';
import { AiModule } from './ai/ai.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { AuditModule } from './audit/audit.module';
import { PrismaModule } from './prisma.module';
import { StudyAbroadModule } from './study-abroad/study-abroad.module';
import { TrafficModule } from './traffic/traffic.module';
import { ContactModule } from './contact/contact.module';
import { TestimonialModule } from './testimonial/testimonial.module';
import { CourseInquiryModule } from './course-inquiry/course-inquiry.module';

import { ConfigModule } from '@nestjs/config';
import { MailerModule } from './mailer/mailer.module';
import { NewsletterModule } from './newsletter/newsletter.module';
import { BlogModule } from './blog/blog.module';
import { UploadModule } from './upload/upload.module';
import { CategoryModule } from './category/category.module';
import { CourseSectionModule } from './course-section/course-section.module';
import { RolesModule } from './roles/roles.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Integration } from './admin/entities/integration.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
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
          database: url.pathname.slice(1), // Remove leading '/'
          entities: [Integration],
          synchronize: true, // Set to false in production
        };
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 1000 }]),
    MockTestModule,
    AdminModule,
    CourseModule,
    AiConfigModule,
    VideoLibraryModule,
    PaymentModule,
    CouponModule,
    CounsellingModule,
    CmsModule,
    AnalyticsModule,
    SettingsModule,
    AiModule,
    UsersModule,
    AuthModule,
    MailerModule,
    NewsletterModule,
    BlogModule,
    StudyAbroadModule,
    TrafficModule,
    AuditModule,
    PrismaModule,
    ContactModule,
    TestimonialModule,
    UploadModule,
    CategoryModule,
    CourseSectionModule,
    RolesModule,
    IntegrationsModule,
    CourseInquiryModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public'),
      serveRoot: '/',
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }