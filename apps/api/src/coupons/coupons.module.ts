import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { VenueModule } from '../venue/venue.module.js';
import { CouponsController } from './coupons.controller.js';
import { CouponsService } from './coupons.service.js';
import { FacilitiesModule } from '../facilities/facilities.module.js';

@Module({ imports: [AuthModule, VenueModule, FacilitiesModule], controllers: [CouponsController], providers: [CouponsService], exports: [CouponsService] })
export class CouponsModule {}
