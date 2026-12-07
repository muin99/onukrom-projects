import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { VenueModule } from './venue/venue.module.js';
import { SlotsModule } from './slots/slots.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { ProfileModule } from './profile/profile.module.js';
import { TournamentsModule } from './tournaments/tournaments.module.js';
import { FinanceModule } from './finance/finance.module.js';

@Module({ imports: [DatabaseModule, AuthModule, VenueModule, SlotsModule, BookingsModule, PaymentsModule, ProfileModule, TournamentsModule, FinanceModule] })
export class AppModule {}

