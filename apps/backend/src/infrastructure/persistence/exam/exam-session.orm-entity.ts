import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('exam_sessions')
@Index('IDX_exam_sessions_candidate', ['candidateId', 'examId', 'startedAt'])
export class ExamSessionOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  examId: string;

  @Column({ type: 'varchar', length: 100 })
  candidateId: string;

  @Column({ type: 'varchar', length: 10, default: 'stage1' })
  stage: string;

  @Column({ type: 'datetime', precision: 3 })
  startedAt: Date;

  @Column({ type: 'datetime', precision: 3, nullable: true })
  stageTwoStartedAt: Date | null;

  @Column({ type: 'json', nullable: true })
  lastCheck: unknown;

  @Column({ type: 'datetime', precision: 3, nullable: true })
  finishedAt: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true, select: false })
  accessTokenHash: string | null;
}
