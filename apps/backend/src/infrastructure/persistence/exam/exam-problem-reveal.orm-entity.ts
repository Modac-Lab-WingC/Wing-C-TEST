import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_problem_reveals')
@Index('IDX_exam_problem_reveals_session_unit', ['sessionId', 'unitId'], { unique: true })
export class ExamProblemRevealOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'varchar', length: 50 })
  unitId: string;

  @Column({ type: 'bigint', nullable: true })
  questionId: string | null;

  @Column({ type: 'datetime', precision: 3 })
  revealedAt: Date;
}
