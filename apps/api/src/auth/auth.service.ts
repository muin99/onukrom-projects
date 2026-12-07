import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { DataSource, EntityManager, MoreThan } from 'typeorm';
import { Input, string } from '../input.js';
import { AccountEntity, Role, Session } from './account.entity.js';

export type Account = Pick<AccountEntity, 'id' | 'login' | 'name' | 'role'>;
export interface Request { headers: { cookie?: string }; account?: Account }
export interface Response { setHeader(name: string, value: string): void }
const sessionSeconds = 7 * 24 * 60 * 60;
const derive = promisify(scrypt);
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
const cookieToken = (request: Request) => /(?:^|;\s*)arena_session=([a-f0-9]{64})(?:;|$)/.exec(request.headers.cookie ?? '')?.[1];
const cookie = (response: Response, value: string, age: number) => response.setHeader(
  'Set-Cookie', 'arena_session=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + age +
    (process.env.SECURE_COOKIES === 'true' || process.env.VERCEL === '1' ? '; Secure' : ''),
);

async function hash(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64) as Buffer).toString('hex');
}

function publicAccount({ id, login, name, role }: AccountEntity): Account {
  return { id, login, name, role };
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DataSource) {}

  async seedAdmin() {
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
    if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must have at least 12 characters.');
    const login = ADMIN_EMAIL.trim().toLowerCase();
    const accounts = this.db.getRepository(AccountEntity);
    if (await accounts.existsBy({ login })) return;
    await accounts.createQueryBuilder().insert().values({
      login, name: 'Venue admin', password: await hash(ADMIN_PASSWORD), role: Role.Admin,
    }).orIgnore().execute();
  }

  async createGuest(manager: EntityManager, name: string, phone: string) {
    const login = 'player-' + randomBytes(6).toString('hex');
    const password = randomBytes(15).toString('base64url');
    const repository = manager.getRepository(AccountEntity);
    const account = await repository.save(repository.create({ login, name, phone, password: await hash(password), role: Role.Customer }));
    return { account: publicAccount(account), password };
  }

  async login(body: Input, response: Response) {
    const login = string(body.login, 'Account ID or email').toLowerCase();
    const password = string(body.password, 'Password', 128);
    const user = await this.db.getRepository(AccountEntity).createQueryBuilder('account')
      .addSelect('account.password').where({ login }).getOne();
    const [salt, expected] = (user?.password ?? '00000000000000000000000000000000:' + '00'.repeat(64)).split(':');
    const valid = timingSafeEqual(await derive(password, salt, 64) as Buffer, Buffer.from(expected, 'hex'));
    if (!user || !valid) throw new UnauthorizedException('Account ID or password is incorrect.');
    this.attachSession(response, await this.issue(this.db.manager, user.id));
    return publicAccount(user);
  }

  async issue(manager: EntityManager, accountId: string) {
    const token = randomBytes(32).toString('hex');
    await manager.getRepository(Session).insert({ token: digest(token), accountId, expiresAt: new Date(Date.now() + sessionSeconds * 1000) });
    return token;
  }

  attachSession(response: Response, token: string) {
    cookie(response, token, sessionSeconds);
  }

  async current(request: Request) {
    const token = cookieToken(request);
    if (!token) return null;
    const session = await this.db.getRepository(Session).findOne({
      where: { token: digest(token), expiresAt: MoreThan(new Date()) }, relations: { account: true },
    });
    return session ? publicAccount(session.account) : null;
  }

  async logout(request: Request, response: Response) {
    const token = cookieToken(request);
    if (token) await this.db.getRepository(Session).delete({ token: digest(token) });
    cookie(response, '', 0);
    return { signedOut: true };
  }
}
