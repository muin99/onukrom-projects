import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AuthService } from './auth/auth.service.js';
import { VenueService } from './venue/venue.service.js';
import { FacilitiesService } from './facilities/facilities.service.js';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  try {
    await app.get(VenueService).initialize();
    await app.get(FacilitiesService).initialize();
    await app.get(AuthService).seedAdmin();
    await app.listen(Number(process.env.PORT ?? 4000), process.env.API_HOST ?? '127.0.0.1');
  } catch (error) {
    await app.close();
    throw error;
  }
}

bootstrap().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

