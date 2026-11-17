import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('exam_workspace_files')
export class ExamWorkspaceFileOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  sessionId: string;

  @PrimaryColumn({ type: 'varchar', length: 500 })
  path: string;

  @Column({ type: 'mediumblob' })
  content: Buffer;

  @Column({ type: 'datetime', precision: 3 })
  updatedAt: Date;
}
