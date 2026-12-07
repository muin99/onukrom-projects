import { Check, Column, CreateDateColumn, Entity, Exclusion, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Facility } from '../facilities/facility.entity.js';

export enum TournamentStatus { Pending = 'pending', Approved = 'approved', Rejected = 'rejected', Cancelled = 'cancelled' }

@Entity('tournament_requests')
@Index(['facilitySlug', 'status', 'approvedStartsAt'])
@Exclusion('XCL_tournament_facility_time', 'USING gist ("facilitySlug" WITH =, tstzrange("approvedStartsAt", "approvedEndsAt", \'[)\') WITH &&) WHERE ("status" = \'approved\')')
@Check('"requestedEndsAt" > "requestedStartsAt"')
@Check('("approvedStartsAt" IS NULL AND "approvedEndsAt" IS NULL) OR ("approvedStartsAt" IS NOT NULL AND "approvedEndsAt" IS NOT NULL AND "approvedEndsAt" > "approvedStartsAt")')
@Check('"status" <> \'approved\' OR "approvedStartsAt" IS NOT NULL')
export class TournamentRequest {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('text') facilitySlug!: string;
  @ManyToOne(() => Facility, { nullable: false }) @JoinColumn({ name: 'facilitySlug' }) facility!: Facility;
  @Column('text') title!: string;
  @Column('text') organizer!: string;
  @Column('text') phone!: string;
  @Column('integer') teams!: number;
  @Column('text', { default: '' }) details!: string;
  @Column('timestamptz') requestedStartsAt!: Date;
  @Column('timestamptz') requestedEndsAt!: Date;
  @Column('timestamptz', { nullable: true }) approvedStartsAt!: Date | null;
  @Column('timestamptz', { nullable: true }) approvedEndsAt!: Date | null;
  @Column({ type: 'enum', enum: TournamentStatus, default: TournamentStatus.Pending }) status!: TournamentStatus;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
}
