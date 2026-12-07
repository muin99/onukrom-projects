import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/auth.guards.js';
import { Request } from '../auth/auth.service.js';
import { Input } from '../input.js';
import { FinanceService } from './finance.service.js';

@Controller('admin/finance')
@UseGuards(AdminGuard)
export class FinanceController {
  constructor(private readonly finance: FinanceService) {}

  @Get()
  report(@Query('month') month?: string) { return this.finance.report(month); }

  @Get('bookings')
  bookings() { return this.finance.bookingOptions(); }

  @Post('cash')
  record(@Req() request: Request, @Body() body: Input) { return this.finance.record(body, request.account!.id); }
}
