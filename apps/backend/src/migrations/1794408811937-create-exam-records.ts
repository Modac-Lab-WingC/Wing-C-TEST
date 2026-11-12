import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamRecords1794408811937 implements MigrationInterface {
  name = 'CreateExamRecords1794408811937';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_assistant_turns\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`examId\` varchar(100) NOT NULL,
                \`stage\` varchar(10) NOT NULL,
                \`blocked\` tinyint NOT NULL,
                \`payload\` json NOT NULL,
                \`createdAt\` datetime(3) NOT NULL,
                INDEX \`IDX_exam_assistant_turns_session\` (\`sessionId\`, \`createdAt\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
    await queryRunner.query(`
            CREATE TABLE \`exam_submissions\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`examId\` varchar(100) NOT NULL,
                \`stage\` varchar(10) NOT NULL,
                \`setup\` varchar(40) NOT NULL,
                \`publicPassed\` int NOT NULL,
                \`publicTotal\` int NOT NULL,
                \`hiddenPassed\` int NOT NULL,
                \`hiddenTotal\` int NOT NULL,
                \`code\` json NOT NULL,
                \`publicChecks\` json NOT NULL,
                \`gradeResult\` json NOT NULL,
                \`submittedAt\` datetime(3) NOT NULL,
                INDEX \`IDX_exam_submissions_session\` (\`sessionId\`, \`submittedAt\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_submissions_session\` ON \`exam_submissions\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_submissions\`
        `);
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_assistant_turns_session\` ON \`exam_assistant_turns\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_assistant_turns\`
        `);
  }
}
