import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const origins = (process.env.CORS_ORIGINS || 'http://127.0.0.1:13704,http://localhost:13704')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins });

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder().setTitle('AccessAudit API').setVersion('1.0.0').addBearerAuth().build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));
  }

  const port = Number(process.env.API_PORT || 14704);
  await app.listen(port, '127.0.0.1');
}

bootstrap();
