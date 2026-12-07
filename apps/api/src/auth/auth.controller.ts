import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { Input } from '../input.js';
import { AuthService, Request, Response } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Get('me') current(@Req() request: Request) { return this.auth.current(request); }
  @Post('login') login(@Body() body: Input, @Res({ passthrough: true }) response: Response) { return this.auth.login(body, response); }
  @Post('logout') logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) { return this.auth.logout(request, response); }
}

