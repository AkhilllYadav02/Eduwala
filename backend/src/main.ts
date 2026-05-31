import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow large video file uploads (up to 600 MB)
  app.use(require('express').json({ limit: '650mb' }));
  app.use(require('express').urlencoded({ limit: '650mb', extended: true }));

  // Middleware
  app.use(cookieParser());
  
  // Security
  app.use(helmet());
  
  app.enableCors({
    origin: (origin, callback) => {
      // Get the formal frontend URL from environment
      const frontendUrl = process.env.FRONTEND_URL;
      const allowedOrigins = [
        frontendUrl,
        'https://eduwala.in',
        'https://www.eduwala.in',
        'https://eduwala.vercel.app',
      ].filter(Boolean);

      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) {
        callback(null, true);
        return;
      }

      // Check if origin matches allowed origins
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      // Allow local frontend dev servers (localhost/127.0.0.1 on any port)
      const isLocalDevOrigin =
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);

      if (isLocalDevOrigin) {
        callback(null, true);
        return;
      }

      // If not allowed
      console.warn(`🔒 [CORS] Blocked request from unauthorized origin: ${origin}`);
      callback(new Error('Not allowed by CORS'), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type, Accept, Authorization, X-Requested-With',
  });

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = process.env.PORT ?? 4000;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 Backend is running on: http://127.0.0.1:${port}`);
}
bootstrap();

