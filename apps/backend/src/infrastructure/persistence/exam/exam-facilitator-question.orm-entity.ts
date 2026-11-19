import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_facilitator_questions')
@Index('IDX_exam_facilitator_questions_session', ['sessionId', 'askedAt'])
export class ExamFacilitatorQuestionOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'text' })
  question: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  topicId: string | null;

  @Column({ type: 'text' })
  answer: string;

  @Column({ type: 'datetime', precision: 3 })
  askedAt: Date;

  @Column({ type: 'json', nullable: true })
  matcher: Record<string, unknown> | null;
}
