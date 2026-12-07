import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Input } from '../input.js';
import { AdminGuard, CustomerGuard } from '../auth/auth.guards.js';
import { Request, Response } from '../auth/auth.service.js';
import { BookingsService } from './bookings.service.js';

@Controller()
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}
  @Post('bookings') hold(@Body() body: Input, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    return this.bookings.hold(body, request, response);
  }
  @UseGuards(CustomerGuard)
  @Get('bookings') list(@Req() request: Request) { return this.bookings.list(request.account!.id); }
  @UseGuards(AdminGuard)
  @Get('admin/bookings') admin() { return this.bookings.list(); }
}

