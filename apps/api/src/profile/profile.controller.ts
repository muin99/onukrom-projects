import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { CustomerGuard } from '../auth/auth.guards.js';
import { Request } from '../auth/auth.service.js';
import { Input } from '../input.js';
import { ProfileService } from './profile.service.js';

@Controller('profile')
@UseGuards(CustomerGuard)
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  get(@Req() request: Request) {
    return this.profile.get(request.account!.id);
  }

  @Put()
  update(@Req() request: Request, @Body() body: Input) {
    return this.profile.update(request.account!.id, body);
  }
}
