import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller.js';
import { BookingsService } from './bookings.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { VenueModule } from '../venue/venue.module.js';
import { CouponsModule } from '../coupons/coupons.module.js';
import { FacilitiesModule } from '../facilities/facilities.module.js';
@Module({ imports: [AuthModule, VenueModule, CouponsModule, FacilitiesModule], controllers: [BookingsController], providers: [BookingsService] })
export class BookingsModule {}

