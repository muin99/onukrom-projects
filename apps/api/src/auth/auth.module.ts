import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AdminGuard, CustomerGuard } from './auth.guards.js';
@Module({ controllers: [AuthController], providers: [AuthService, CustomerGuard, AdminGuard], exports: [AuthService, CustomerGuard, AdminGuard] })
export class AuthModule {}

