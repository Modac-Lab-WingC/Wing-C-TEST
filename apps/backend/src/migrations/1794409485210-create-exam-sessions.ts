import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamSessions1794409485210 implements MigrationInterface {
  name = 'CreateExamSessions1794409485210';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_sessions\` (
                \`id\` varchar(36) NOT NULL,
                \`examId\` varchar(100) NOT NULL,
                \`candidateId\` varchar(100) NOT NULL,
                \`startedAt\` datetime(3) NOT NULL,
                INDEX \`IDX_exam_sessions_candidate\` (\`candidateId\`, \`examId\`, \`startedAt\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_exam_sessions_candidate\` ON \`exam_sessions\`
        `);
    await queryRunner.query(`
            DROP TABLE \`exam_sessions\`
        `);
  }
}
