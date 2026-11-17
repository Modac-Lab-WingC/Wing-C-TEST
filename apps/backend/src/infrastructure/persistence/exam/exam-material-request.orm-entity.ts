import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('exam_material_requests')
@Index('IDX_exam_material_requests_session', ['sessionId', 'requestedAt'])
export class ExamMaterialRequestOrmEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'varchar', length: 36 })
  sessionId: string;

  @Column({ type: 'varchar', length: 10 })
  stage: string;

  @Column({ type: 'varchar', length: 100 })
  materialId: string;

  @Column({ type: 'datetime', precision: 3 })
  requestedAt: Date;
}
