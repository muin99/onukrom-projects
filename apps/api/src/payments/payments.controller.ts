import { Body, Controller, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Input } from '../input.js';
import { AdminGuard, CustomerGuard } from '../auth/auth.guards.js';
import { Request } from '../auth/auth.service.js';
import { PaymentsService } from './payments.service.js';

@Controller()
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}
  @UseGuards(CustomerGuard)
  @Post('bookings/:id/payment') submit(@Param('id') id: string, @Req() request: Request, @Body() body: Input) {
    return this.payments.submit(id, request.account!.id, body);
  }
  @UseGuards(AdminGuard)
  @Patch('admin/bookings/:id/payment') review(@Param('id') id: string, @Req() request: Request, @Body() body: Input) {
    return this.payments.review(id, request.account!.id, body);
  }
}

