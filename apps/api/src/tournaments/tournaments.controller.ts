import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/auth.guards.js';
import { Input } from '../input.js';
import { TournamentsService } from './tournaments.service.js';

@Controller()
export class TournamentsController {
  constructor(private readonly tournaments: TournamentsService) {}

  @Post('tournaments/requests')
  submit(@Body() body: Input) { return this.tournaments.submit(body); }

  @UseGuards(AdminGuard)
  @Get('admin/tournaments')
  list() { return this.tournaments.list(); }

  @UseGuards(AdminGuard)
  @Patch('admin/tournaments/:id')
  review(@Param('id') id: string, @Body() body: Input) { return this.tournaments.review(id, body); }
}
