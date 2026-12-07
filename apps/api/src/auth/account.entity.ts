import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn } from 'typeorm';

export enum Role { Customer = 'customer', Admin = 'admin' }

@Entity('accounts')
export class AccountEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column('text', { unique: true }) login!: string;
  @Column('text') name!: string;
  @Column('text', { default: '' }) phone!: string;
  @Column('text', { nullable: true }) area!: string | null;
  @Column('text', { nullable: true }) bloodGroup!: string | null;
  @Column('text', { select: false }) password!: string;
  @Column({ type: 'enum', enum: Role, default: Role.Customer }) role!: Role;
}

@Entity('sessions')
export class Session {
  @PrimaryColumn('text') token!: string;
  @Column('uuid') accountId!: string;
  @ManyToOne(() => AccountEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'accountId' }) account!: AccountEntity;
  @Column('timestamptz') expiresAt!: Date;
}
