import type { Relation } from 'typeorm';
import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryColumn, Unique } from 'typeorm';
import { AccountEntity } from '../auth/account.entity.js';
import { Booking } from '../bookings/booking.entity.js';

@Entity('payments')
@Check('"amount" > 0')
@Unique(['method', 'reference'])
export class Payment {
  @PrimaryColumn('uuid') bookingId!: string;
  @OneToOne(() => Booking, booking => booking.payment) @JoinColumn({ name: 'bookingId' }) booking!: Relation<Booking>;
  @Column('text') method!: string;
  @Column('text') sender!: string;
  @Column('text') reference!: string;
  @Column('integer') amount!: number;
  @CreateDateColumn({ type: 'timestamptz' }) submittedAt!: Date;
  @Column('timestamptz', { nullable: true }) reviewedAt!: Date | null;
  @Column('uuid', { nullable: true }) reviewerId!: string | null;
  @ManyToOne(() => AccountEntity) @JoinColumn({ name: 'reviewerId' }) reviewer?: AccountEntity;
}
