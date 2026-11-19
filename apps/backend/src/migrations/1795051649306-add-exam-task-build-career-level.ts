import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamTaskBuildCareerLevel1795051649306 implements MigrationInterface {
  name = 'AddExamTaskBuildCareerLevel1795051649306';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_task_builds\`
            ADD \`careerLevel\` varchar(10) NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_task_builds\` DROP COLUMN \`careerLevel\`
        `);
  }
}
