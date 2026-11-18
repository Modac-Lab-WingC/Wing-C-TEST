import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('process_scorings')
@Index('IDX_process_scorings_session_version', ['sessionId', 'version'], { unique: true })
export class ProcessScoringOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'int' })
  version: number;

  @Column({ type: 'varchar', length: 10 })
  status: string;

  @Column({ type: 'varchar', length: 20 })
  level: string;

  @Column({ type: 'varchar', length: 100 })
  model: string;

  @Column({ type: 'varchar', length: 50 })
  promptVersion: string;

  @Column({ type: 'varchar', length: 50 })
  rubricVersion: string;

  @Column({ type: 'json', nullable: true })
  result: unknown;

  @Column({ type: 'json' })
  errors: unknown;

  @Column({ type: 'json' })
  warnings: unknown;

  @Column({ type: 'mediumtext', nullable: true })
  rawResponse: string | null;

  @Column({ type: 'datetime', precision: 3 })
  requestedAt: Date;

  @Column({ type: 'int', nullable: true })
  durationMs: number | null;

  @Column({ type: 'datetime', precision: 3 })
  createdAt: Date;
}
