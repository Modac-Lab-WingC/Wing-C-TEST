import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamProblemReveals1794586930126 implements MigrationInterface {
  name = 'CreateExamProblemReveals1794586930126';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_problem_reveals\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`unitId\` varchar(50) NOT NULL,
                \`questionId\` bigint NULL,
                \`revealedAt\` datetime(3) NOT NULL,
                UNIQUE INDEX \`IDX_exam_problem_reveals_session_unit\` (\`sessionId\`, \`unitId\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_problem_reveals_session_unit\` ON \`exam_problem_reveals\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_problem_reveals\`
        `);
  }
}
