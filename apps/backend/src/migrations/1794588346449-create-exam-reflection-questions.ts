import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamReflectionQuestions1794588346449 implements MigrationInterface {
  name = 'CreateExamReflectionQuestions1794588346449';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_reflection_questions\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`position\` int NOT NULL,
                \`kind\` varchar(20) NOT NULL,
                \`question\` varchar(500) NOT NULL,
                \`answer\` text NULL,
                \`generatedBy\` varchar(10) NOT NULL,
                \`createdAt\` datetime(3) NOT NULL,
                \`answeredAt\` datetime(3) NULL,
                UNIQUE INDEX \`IDX_exam_reflection_questions_session_position\` (\`sessionId\`, \`position\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_reflection_questions_session_position\` ON \`exam_reflection_questions\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_reflection_questions\`
        `);
  }
}
