import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as yaml from 'js-yaml';
import * as fs from 'fs';
import * as path from 'path';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const configPath = path.join(__dirname, 'config.yaml');
  const config = yaml.load(fs.readFileSync(configPath, 'utf8')) as any;

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }));

  app.enableCors({
    origin: config.app.frontendUrl,
    credentials: true,
  });

  await app.listen(config.app.port, config.app.host);
  console.log(`TintFlip API running on http://${config.app.host}:${config.app.port}`);
  console.log(`GraphQL Playground: http://${config.app.host}:${config.app.port}/graphql`);
}

bootstrap();
