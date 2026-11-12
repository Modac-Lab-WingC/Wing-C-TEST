import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('report_display_numbers')
@Index('UQ_report_display_numbers_session', ['sessionId'], { unique: true })
export class ReportDisplayNumberOrmEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  displayNumber: number;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'datetime', precision: 3 })
  assignedAt: Date;
}
