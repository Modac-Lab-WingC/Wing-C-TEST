import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamFacilitatorQuestionMatcher1795061185808 implements MigrationInterface {
  name = 'AddExamFacilitatorQuestionMatcher1795061185808';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_facilitator_questions\`
            ADD \`matcher\` json NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_facilitator_questions\` DROP COLUMN \`matcher\`
        `);
  }
}
