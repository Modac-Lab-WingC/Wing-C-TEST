import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('score_confirmations')
@Index('IDX_score_confirmations_session_version', ['sessionId', 'version'], { unique: true })
export class ScoreConfirmationOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'int' })
  version: number;

  @Column({ type: 'int' })
  scoringVersion: number;

  @Column({ type: 'json' })
  scores: unknown;

  @Column({ type: 'datetime', precision: 3 })
  confirmedAt: Date;
}
