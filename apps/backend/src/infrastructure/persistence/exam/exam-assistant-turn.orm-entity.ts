import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_assistant_turns')
@Index('IDX_exam_assistant_turns_session', ['sessionId', 'createdAt'])
export class ExamAssistantTurnOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'varchar', length: 100 })
  examId: string;

  @Column({ type: 'varchar', length: 10 })
  stage: string;

  @Column({ type: 'varchar', length: 20, default: 'coding' })
  channel: string;

  @Column({ type: 'boolean' })
  blocked: boolean;

  @Column({ type: 'json' })
  payload: Record<string, unknown>;

  @Column({ type: 'datetime', precision: 3 })
  createdAt: Date;
}
