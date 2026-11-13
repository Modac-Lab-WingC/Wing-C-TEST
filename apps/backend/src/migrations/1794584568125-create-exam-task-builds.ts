import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExamTaskBuilds1794584568125 implements MigrationInterface {
  name = 'CreateExamTaskBuilds1794584568125';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`exam_task_builds\` (
                \`buildId\` varchar(100) NOT NULL,
                \`commonId\` varchar(40) NOT NULL,
                \`title\` varchar(500) NOT NULL,
                \`readme\` mediumtext NOT NULL,
                \`facilitator\` json NOT NULL,
                \`candidateHashes\` json NOT NULL,
                \`cachedAt\` datetime(3) NOT NULL,
                PRIMARY KEY (\`buildId\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE \`exam_task_builds\`
        `);
  }
}
