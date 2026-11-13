import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAssistantTurnChannel1794584534206 implements MigrationInterface {
  name = 'AddAssistantTurnChannel1794584534206';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_assistant_turns\`
            ADD \`channel\` varchar(20) NOT NULL DEFAULT 'coding'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_assistant_turns\` DROP COLUMN \`channel\`
        `);
  }
}
