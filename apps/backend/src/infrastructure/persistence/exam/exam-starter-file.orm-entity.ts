import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('exam_starter_files')
export class ExamStarterFileOrmEntity {
  @PrimaryColumn({ type: 'varchar', length: 200 })
  image: string;

  @PrimaryColumn({ type: 'varchar', length: 500 })
  path: string;

  @Column({ type: 'mediumblob' })
  content: Buffer;
}
