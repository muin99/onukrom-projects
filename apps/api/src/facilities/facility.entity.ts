import { Check, Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('facilities')
@Check('("price" IS NULL OR "price" > 0) AND ("advance" IS NULL OR "advance" > 0) AND ("duration" IS NULL OR "duration" BETWEEN 15 AND 480)')
export class Facility {
  @PrimaryColumn('text') slug!: string;
  @Column('text') name!: string;
  @Column('text') description!: string;
  @Column('text') sport!: string;
  @Column('boolean', { default: true }) bookable!: boolean;
  @Column('boolean', { default: true }) visible!: boolean;
  @Column('integer', { nullable: true }) price!: number | null;
  @Column('integer', { nullable: true }) advance!: number | null;
  @Column('integer', { nullable: true }) duration!: number | null;
}
