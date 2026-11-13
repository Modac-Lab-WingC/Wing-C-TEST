import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_reflection_questions')
@Index('IDX_exam_reflection_questions_session_position', ['sessionId', 'position'], { unique: true })
export class ExamReflectionQuestionOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'int' })
  position: number;

  @Column({ type: 'varchar', length: 20 })
  kind: string;

  @Column({ type: 'varchar', length: 500 })
  question: string;

  @Column({ type: 'text', nullable: true })
  answer: string | null;

  @Column({ type: 'varchar', length: 10 })
  generatedBy: string;

  @Column({ type: 'datetime', precision: 3 })
  createdAt: Date;

  @Column({ type: 'datetime', precision: 3, nullable: true })
  answeredAt: Date | null;
}
