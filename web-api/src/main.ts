import 'reflect-metadata';
import './load-env';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import express from 'express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  // Holds bootstrap output until pino replaces the default logger.
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  const port = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use(cookieParser());

  await app.listen(port);
}

void bootstrap();
