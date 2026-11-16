import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamSessionAccessToken1794732742910 implements MigrationInterface {
  name = 'AddExamSessionAccessToken1794732742910';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\`
            ADD \`accessTokenHash\` varchar(64) NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\` DROP COLUMN \`accessTokenHash\`
        `);
  }
}
