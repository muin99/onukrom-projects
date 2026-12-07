import { Check, Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('settings')
@Check('"id" = 1 AND "price" > 0 AND "advance" BETWEEN 1 AND "price" AND "duration" BETWEEN 15 AND 480')
export class VenueSettings {
  @PrimaryColumn('integer') id!: number;
  @Column('integer') price!: number;
  @Column('integer') advance!: number;
  @Column('integer') duration!: number;
  @Column('text') method!: string;
  @Column('text') recipient!: string;
}
