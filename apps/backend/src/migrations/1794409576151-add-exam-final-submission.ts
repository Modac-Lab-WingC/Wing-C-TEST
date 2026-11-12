import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamFinalSubmission1794409576151 implements MigrationInterface {
  name = 'AddExamFinalSubmission1794409576151';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\`
            ADD \`finishedAt\` datetime(3) NULL
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_submissions\`
            ADD \`isFinal\` tinyint NOT NULL DEFAULT 0
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_submissions\` DROP COLUMN \`isFinal\`
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\` DROP COLUMN \`finishedAt\`
        `);
  }
}
