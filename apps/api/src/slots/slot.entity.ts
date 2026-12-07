import { Check, Column, DeleteDateColumn, Entity, Exclusion, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Facility } from '../facilities/facility.entity.js';

@Entity('slots')
@Check('"endsAt" > "startsAt" AND ("price" IS NULL OR "price" > 0)')
@Exclusion('XCL_slots_facility_time', 'USING gist ("facilitySlug" WITH =, tstzrange("startsAt", "endsAt", \'[)\') WITH &&) WHERE ("removedAt" IS NULL)')
export class Slot {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('text') facilitySlug!: string;
  @ManyToOne(() => Facility, { nullable: false }) @JoinColumn({ name: 'facilitySlug' }) facility!: Facility;
  @Index() @Column('timestamptz') startsAt!: Date;
  @Column('timestamptz') endsAt!: Date;
  @Column('integer', { nullable: true }) price!: number | null;
  @Column('boolean', { default: true }) enabled!: boolean;
  @DeleteDateColumn({ type: 'timestamptz' }) removedAt!: Date | null;
}
