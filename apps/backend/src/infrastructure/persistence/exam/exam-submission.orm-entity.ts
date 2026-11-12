import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_submissions')
@Index('IDX_exam_submissions_session', ['sessionId', 'submittedAt'])
export class ExamSubmissionOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'varchar', length: 100 })
  examId: string;

  @Column({ type: 'varchar', length: 10 })
  stage: string;

  @Column({ type: 'boolean', default: false })
  isFinal: boolean;

  @Column({ type: 'varchar', length: 40 })
  setup: string;

  @Column({ type: 'int' })
  publicPassed: number;

  @Column({ type: 'int' })
  publicTotal: number;

  @Column({ type: 'int' })
  hiddenPassed: number;

  @Column({ type: 'int' })
  hiddenTotal: number;

  @Column({ type: 'json' })
  code: unknown;

  @Column({ type: 'json' })
  publicChecks: unknown;

  @Column({ type: 'json' })
  gradeResult: unknown;

  @Column({ type: 'datetime', precision: 3 })
  submittedAt: Date;
}
