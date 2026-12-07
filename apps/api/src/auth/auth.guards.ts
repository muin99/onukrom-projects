import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService, Request } from './auth.service.js';
import { Role } from './account.entity.js';

@Injectable()
export class CustomerGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const account = await this.auth.current(request);
    if (!account) throw new UnauthorizedException('Sign in to continue.');
    request.account = account;
    return true;
  }
}

@Injectable()
export class AdminGuard extends CustomerGuard {
  async canActivate(context: ExecutionContext) {
    await super.canActivate(context);
    if (context.switchToHttp().getRequest<Request>().account?.role !== Role.Admin) throw new ForbiddenException('Admin access required.');
    return true;
  }
}
