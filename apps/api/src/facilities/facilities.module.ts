import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FacilitiesController } from './facilities.controller.js';
import { FacilitiesService } from './facilities.service.js';

@Module({ imports: [AuthModule], controllers: [FacilitiesController], providers: [FacilitiesService], exports: [FacilitiesService] })
export class FacilitiesModule {}
