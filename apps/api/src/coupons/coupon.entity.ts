import { Check, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { KickoffWindow } from './kickoff-schedule.js';

export enum DiscountType { Fixed = 'fixed', Percentage = 'percentage' }

@Entity('coupons')
@Check('"value" > 0 AND ("type" <> \'percentage\' OR "value" <= 100) AND "minimumSpend" >= 0')
@Check('"usageLimit" IS NULL OR "usageLimit" > 0')
@Check('"startsOn" IS NULL OR "endsOn" IS NULL OR "startsOn" <= "endsOn"')
export class Coupon {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('text', { unique: true }) code!: string;
  @Column({ type: 'enum', enum: DiscountType }) type!: DiscountType;
  @Column('integer') value!: number;
  @Column('integer', { default: 0 }) minimumSpend!: number;
  @Column('integer', { nullable: true }) usageLimit!: number | null;
  @Column('date', { nullable: true }) startsOn!: string | null;
  @Column('date', { nullable: true }) endsOn!: string | null;
  @Column('jsonb', { default: () => "'[]'::jsonb" }) kickoffSchedule!: KickoffWindow[];
  @Column('boolean', { default: true }) enabled!: boolean;
}
