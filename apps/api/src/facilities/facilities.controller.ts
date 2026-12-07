import { Body, Controller, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/auth.guards.js';
import { Input } from '../input.js';
import { FacilitiesService } from './facilities.service.js';

@Controller()
export class FacilitiesController {
  constructor(private readonly facilities: FacilitiesService) {}
  @Get('facilities') list() { return this.facilities.list(); }
  @UseGuards(AdminGuard)
  @Get('admin/facilities') listAll() { return this.facilities.list(true); }
  @UseGuards(AdminGuard)
  @Post('admin/facilities') create(@Body() body: Input) { return this.facilities.save(body); }
  @UseGuards(AdminGuard)
  @Put('admin/facilities/:slug') update(@Param('slug') slug: string, @Body() body: Input) { return this.facilities.save(body, slug); }
}
