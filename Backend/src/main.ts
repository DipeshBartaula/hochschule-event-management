import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { writeFileSync } from 'fs';

(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Serve static files from event-banner directory (configurable for Docker volume mounts)
  const bannerDir =
    process.env.EVENT_BANNER_DIR || join(process.cwd(), 'event-banner');
  app.useStaticAssets(bannerDir, {
    prefix: '/event-banner/',
  });

  // Serve static files from shop-items directory
  const shopItemsDir =
    process.env.SHOP_ITEM_DIR || join(process.cwd(), 'shop-items');
  app.useStaticAssets(shopItemsDir, {
    prefix: '/shop-items/',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Enable CORS
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(origin => origin.trim())
    : ['*'];

  app.enableCors({
    origin: allowedOrigins.includes('*') ? '*' : (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const config = new DocumentBuilder()
    .setTitle('EventCraft API')
    .setDescription('REST + WebSocket endpoints for EventCraft')
    .setVersion('1.0.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  writeFileSync('openapi.json', JSON.stringify(document, null, 2));


  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
  console.log(
    `🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`,
  );
  console.log(
    `📘 Swagger docs available at: http://localhost:${process.env.PORT ?? 3000}/docs`,
  );
}
void bootstrap();
