import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Input, integer, phone, string } from '../input.js';
import { VenueSettings } from './settings.entity.js';

export const VENUE = { name: 'Metroplex Sporting Complex', timezone: 'Asia/Dhaka', currency: 'BDT' };
export const educationalDemo = process.env.EDUCATIONAL_DEMO === 'true';

@Injectable()
export class VenueService {
  constructor(private readonly db: DataSource) {}

  async initialize() {
    await this.db.getRepository(VenueSettings).createQueryBuilder().insert().values({
      id: 1, price: 2400, advance: 800, duration: 90, method: 'bKash', recipient: '',
    }).orIgnore().execute();
  }

  async settings(manager: EntityManager = this.db.manager) {
    return manager.getRepository(VenueSettings).findOneByOrFail({ id: 1 });
  }

  paymentInstructions(settings: VenueSettings) {
    return educationalDemo ? { method: 'Simulated transfer', recipient: '00000000000' } : { method: settings.method, recipient: settings.recipient };
  }

  async update(body: Input) {
    const price = integer(body.price, 'Default price', 1, 1000000);
    const values = {
      id: 1, price, advance: integer(body.advance, 'Minimum advance', 1, price),
      duration: integer(body.duration, 'Default duration', 15, 480),
      method: string(body.method, 'Payment method', 40),
      recipient: typeof body.recipient === 'string' && !body.recipient.trim() ? '' : phone(body.recipient),
    };
    await this.db.getRepository(VenueSettings).update(1, values);
    return values;
  }
}
