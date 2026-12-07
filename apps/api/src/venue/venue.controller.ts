import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { Input } from '../input.js';
import { AdminGuard } from '../auth/auth.guards.js';
import { educationalDemo, VenueService, VENUE } from './venue.service.js';

@Controller()
export class VenueController {
  constructor(private readonly venue: VenueService) {}
  @Get('venue') async get() {
    const { recipient, id, ...settings } = await this.venue.settings();
    return { ...VENUE, ...settings, paymentsReady: educationalDemo || Boolean(recipient), sampleSchedule: educationalDemo || process.env.SAMPLE_SCHEDULE === 'true' };
  }
  @UseGuards(AdminGuard)
  @Get('admin/settings') settings() { return this.venue.settings(); }
  @UseGuards(AdminGuard)
  @Put('admin/settings') update(@Body() body: Input) { return this.venue.update(body); }
}

