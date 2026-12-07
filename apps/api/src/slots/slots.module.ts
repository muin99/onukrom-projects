import { Module } from '@nestjs/common';
import { SlotsController } from './slots.controller.js';
import { SlotsService } from './slots.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { VenueModule } from '../venue/venue.module.js';
import { FacilitiesModule } from '../facilities/facilities.module.js';
@Module({ imports: [AuthModule, VenueModule, FacilitiesModule], controllers: [SlotsController], providers: [SlotsService] })
export class SlotsModule {}

