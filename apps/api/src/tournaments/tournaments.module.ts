import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FacilitiesModule } from '../facilities/facilities.module.js';
import { TournamentsController } from './tournaments.controller.js';
import { TournamentsService } from './tournaments.service.js';

@Module({ imports: [AuthModule, FacilitiesModule], controllers: [TournamentsController], providers: [TournamentsService] })
export class TournamentsModule {}
