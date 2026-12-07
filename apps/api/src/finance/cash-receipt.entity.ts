import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { AccountEntity } from '../auth/account.entity.js';
import { Booking } from '../bookings/booking.entity.js';

@Entity('cash_receipts')
@Check('"amount" > 0')
export class CashReceipt {
  @PrimaryColumn('uuid') id!: string;
  @Index()
  @Column('uuid', { nullable: true }) bookingId!: string | null;
  @ManyToOne(() => Booking) @JoinColumn({ name: 'bookingId' }) booking?: Booking;
  @Column('integer') amount!: number;
  @Column('text') description!: string;
  @Column('uuid') recordedById!: string;
  @ManyToOne(() => AccountEntity, { nullable: false })
  @JoinColumn({ name: 'recordedById' }) recordedBy!: AccountEntity;
  @Index()
  @CreateDateColumn({ type: 'timestamptz' }) recordedAt!: Date;
}
