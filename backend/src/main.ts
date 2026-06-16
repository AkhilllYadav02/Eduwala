import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow large video file uploads (up to 2 GB)
  app.use(require('express').json({ limit: '2100mb' }));
  app.use(require('express').urlencoded({ limit: '2100mb', extended: true }));

  // Middleware
  app.use(cookieParser());

  // Security
  app.use(helmet());

  app.enableCors({
    origin: [
      'https://eduwala.in',
      'https://www.eduwala.in',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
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