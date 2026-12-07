import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/auth.guards.js';
import { Input } from '../input.js';
import { CouponsService } from './coupons.service.js';

@Controller()
export class CouponsController {
  constructor(private readonly coupons: CouponsService) {}

  @Post('coupons/preview')
  preview(@Body() body: Input) { return this.coupons.preview(body); }

  @UseGuards(AdminGuard)
  @Get('admin/coupons')
  list() { return this.coupons.list(); }

  @UseGuards(AdminGuard)
  @Post('admin/coupons')
  create(@Body() body: Input) { return this.coupons.save(body); }

  @UseGuards(AdminGuard)
  @Put('admin/coupons/:id')
  update(@Param('id') id: string, @Body() body: Input) { return this.coupons.save(body, id); }
}
