import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DomainErrorFilter } from '@/shared/presentation/domain-error.filter';

const app = await NestFactory.create(AppModule);

app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
app.useGlobalFilters(new DomainErrorFilter());

const config = new DocumentBuilder()
  .setTitle('Event Ticket Booking API')
  .setVersion('1.0')
  .build();
SwaggerModule.setup('docs', app, () =>
  SwaggerModule.createDocument(app, config),
);

await app.listen(process.env.PORT ?? 3000);
