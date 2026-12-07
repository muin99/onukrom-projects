import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AccountEntity } from '../auth/account.entity.js';
import { Input, phone, string } from '../input.js';

const bloodGroups = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);

@Injectable()
export class ProfileService {
  constructor(private readonly db: DataSource) {}

  async get(id: string) {
    return this.db.getRepository(AccountEntity).findOneOrFail({
      where: { id },
      select: { login: true, name: true, phone: true, area: true, bloodGroup: true },
    });
  }

  async update(id: string, body: Input) {
    const name = string(body?.name, 'Profile name', 100);
    const contact = phone(body.phone);
    const area = body.area == null || body.area === '' ? null : string(body.area, 'Area', 100);
    const bloodGroup = body.bloodGroup == null || body.bloodGroup === '' ? null : string(body.bloodGroup, 'Blood group', 3);
    if (bloodGroup && !bloodGroups.has(bloodGroup)) throw new BadRequestException('Select a valid blood group.');
    await this.db.getRepository(AccountEntity).update(id, { name, phone: contact, area, bloodGroup });
    return this.get(id);
  }
}
