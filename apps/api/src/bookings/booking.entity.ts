import type { Relation } from 'typeorm';
import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { AccountEntity } from '../auth/account.entity.js';
import { Slot } from '../slots/slot.entity.js';
import { Payment } from '../payments/payment.entity.js';
import { Coupon } from '../coupons/coupon.entity.js';

export enum BookingStatus { Held = 'held', Pending = 'pending', Accepted = 'accepted', Rejected = 'rejected', Expired = 'expired' }

@Entity('bookings')
@Check('"price" > 0 AND "advance" BETWEEN 1 AND "price"')
@Check('("discount" = 0 AND "couponId" IS NULL AND "couponCode" IS NULL) OR ("discount" > 0 AND "couponId" IS NOT NULL AND "couponCode" IS NOT NULL)')
@Index(['slotId'], { unique: true, where: '"status" IN (\'held\',\'pending\',\'accepted\')' })
@Index(['accountId', 'createdAt'])
export class Booking {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('uuid') slotId!: string;
  @ManyToOne(() => Slot) @JoinColumn({ name: 'slotId' }) slot!: Slot;
  @Column('uuid') accountId!: string;
  @ManyToOne(() => AccountEntity) @JoinColumn({ name: 'accountId' }) account!: AccountEntity;
  @Column('integer') price!: number;
  @Column('integer') advance!: number;
  @Index() @Column('uuid', { nullable: true }) couponId!: string | null;
  @ManyToOne(() => Coupon) @JoinColumn({ name: 'couponId' }) coupon?: Coupon;
  @Column('text', { nullable: true }) couponCode!: string | null;
  @Column('integer', { default: 0 }) discount!: number;
  @Column('text') method!: string;
  @Column('text') recipient!: string;
  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.Held }) status!: BookingStatus;
  @Column('timestamptz') expiresAt!: Date;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
  @OneToOne(() => Payment, payment => payment.booking) payment?: Relation<Payment> | null;
}
