import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { AccountEntity, Session } from '../auth/account.entity.js';
import { Booking } from '../bookings/booking.entity.js';
import { Coupon } from '../coupons/coupon.entity.js';
import { Payment } from '../payments/payment.entity.js';
import { Slot } from '../slots/slot.entity.js';
import { VenueSettings } from '../venue/settings.entity.js';
import { Facility } from '../facilities/facility.entity.js';
import { TournamentRequest } from '../tournaments/tournament.entity.js';
import { CashReceipt } from '../finance/cash-receipt.entity.js';

export default new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [AccountEntity, Session, Booking, Coupon, Payment, Slot, VenueSettings, Facility, TournamentRequest, CashReceipt],
  migrations: [import.meta.dirname + '/migrations/*{.js,.ts}'],
  installExtensions: false,
  uuidExtension: 'pgcrypto',
  connectTimeoutMS: 5000,
  poolSize: process.env.VERCEL === '1' ? 3 : 10,
  invalidWhereValuesBehavior: { null: 'throw', undefined: 'throw' },
});
