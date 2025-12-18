import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { version } from '../package.json';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
  }));
  app.use(cookieParser());

  if (process.env.ENABLE_SWAGGER === 'true') {
    const config = new DocumentBuilder()
      .setTitle('blog-server API')
      .setDescription('To access guarded endpoints use **/auth/login** to login. Use **/auth/refresh** to refresh your session.')
      .setVersion(version)
      .addTag('auth')
      .addTag('users')
      .addTag('posts')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
      swaggerOptions: { docExpansion: 'none' },
    });
  }

  await app.listen(3000);
}
bootstrap();
