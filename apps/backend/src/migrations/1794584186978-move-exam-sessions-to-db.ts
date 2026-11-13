import { MigrationInterface, QueryRunner } from 'typeorm';

export class MoveExamSessionsToDb1794584186978 implements MigrationInterface {
  name = 'MoveExamSessionsToDb1794584186978';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_facilitator_questions\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`question\` text NOT NULL,
                \`topicId\` varchar(100) NULL,
                \`answer\` text NOT NULL,
                \`askedAt\` datetime(3) NOT NULL,
                INDEX \`IDX_exam_facilitator_questions_session\` (\`sessionId\`, \`askedAt\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
    await queryRunner.query(`
            CREATE TABLE \`exam_material_requests\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`stage\` varchar(10) NOT NULL,
                \`materialId\` varchar(100) NOT NULL,
                \`requestedAt\` datetime(3) NOT NULL,
                INDEX \`IDX_exam_material_requests_session\` (\`sessionId\`, \`requestedAt\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
    await queryRunner.query(`
            CREATE TABLE \`exam_starter_files\` (
                \`image\` varchar(200) NOT NULL,
                \`path\` varchar(500) NOT NULL,
                \`content\` mediumblob NOT NULL,
                PRIMARY KEY (\`image\`, \`path\`)
            ) ENGINE = InnoDB
        `);
    await queryRunner.query(`
            CREATE TABLE \`exam_workspace_files\` (
                \`sessionId\` varchar(36) NOT NULL,
                \`path\` varchar(500) NOT NULL,
                \`content\` mediumblob NOT NULL,
                \`updatedAt\` datetime(3) NOT NULL,
                PRIMARY KEY (\`sessionId\`, \`path\`)
            ) ENGINE = InnoDB
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\`
            ADD \`stage\` varchar(10) NOT NULL DEFAULT 'stage1'
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\`
            ADD \`stageTwoStartedAt\` datetime(3) NULL
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\`
            ADD \`lastCheck\` json NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\` DROP COLUMN \`lastCheck\`
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\` DROP COLUMN \`stageTwoStartedAt\`
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_sessions\` DROP COLUMN \`stage\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_workspace_files\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_starter_files\`
        `);
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_material_requests_session\` ON \`exam_material_requests\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_material_requests\`
        `);
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_facilitator_questions_session\` ON \`exam_facilitator_questions\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_facilitator_questions\`
        `);
  }
}
