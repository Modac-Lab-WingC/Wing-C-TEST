import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProcessScorings1794936179521 implements MigrationInterface {
  name = 'CreateProcessScorings1794936179521';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`process_scorings\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`version\` int NOT NULL,
                \`status\` varchar(10) NOT NULL,
                \`level\` varchar(20) NOT NULL,
                \`model\` varchar(100) NOT NULL,
                \`promptVersion\` varchar(50) NOT NULL,
                \`rubricVersion\` varchar(50) NOT NULL,
                \`result\` json NULL,
                \`errors\` json NOT NULL,
                \`warnings\` json NOT NULL,
                \`rawResponse\` mediumtext NULL,
                \`requestedAt\` datetime(3) NOT NULL,
                \`durationMs\` int NULL,
                \`createdAt\` datetime(3) NOT NULL,
                UNIQUE INDEX \`IDX_process_scorings_session_version\` (\`sessionId\`, \`version\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_process_scorings_session_version\` ON \`process_scorings\`
        `);
    await queryRunner.query(`
            DROP TABLE \`process_scorings\`
        `);
  }
}
