import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('exam_task_builds')
export class ExamTaskBuildOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 100 })
  buildId: string;

  @Column({ type: 'varchar', length: 40 })
  commonId: string;

  @Column({ type: 'int', default: 0 })
  seq: number;

  @Column({ type: 'varchar', length: 20, default: 'review' })
  status: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'varchar', length: 200, default: '' })
  templateRef: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  careerLevel: string | null;

  @Column({ type: 'mediumtext', nullable: true })
  readme: string | null;

  @Column({ type: 'json', nullable: true })
  facilitator: Record<string, unknown> | null;

  @Column({ type: 'json', nullable: true })
  candidateHashes: string[] | null;

  @Column({ type: 'datetime', precision: 3, nullable: true })
  fetchedAt: Date | null;

  @Column({ type: 'datetime', precision: 3 })
  cachedAt: Date;
}
