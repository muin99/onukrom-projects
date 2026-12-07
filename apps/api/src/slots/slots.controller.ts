import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Input } from '../input.js';
import { AdminGuard } from '../auth/auth.guards.js';
import { SlotsService } from './slots.service.js';

@Controller()
export class SlotsController {
  constructor(private readonly slots: SlotsService) {}
  @Get('slots') list(@Query('from') from: string, @Query('to') to?: string, @Query('facility') facility?: string) { return this.slots.list(from, to, facility); }
  @UseGuards(AdminGuard)
  @Get('admin/slots') admin(@Query('from') from: string, @Query('to') to?: string, @Query('facility') facility?: string) { return this.slots.list(from, to, facility, true); }
  @UseGuards(AdminGuard)
  @Post('admin/slots/generate') generate(@Body() body: Input) { return this.slots.generate(body); }
  @UseGuards(AdminGuard)
  @Patch('admin/slots/prices') prices(@Body() body: Input) { return this.slots.bulkPrice(body); }
  @UseGuards(AdminGuard)
  @Patch('admin/slots/durations') durations(@Body() body: Input) { return this.slots.bulkDuration(body); }
  @UseGuards(AdminGuard)
  @Patch('admin/slots/:id') update(@Param('id') id: string, @Body() body: Input) { return this.slots.update(id, body); }
}

