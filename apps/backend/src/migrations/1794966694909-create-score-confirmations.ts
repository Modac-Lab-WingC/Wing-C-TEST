import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateScoreConfirmations1794966694909 implements MigrationInterface {
  name = 'CreateScoreConfirmations1794966694909';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE \`score_confirmations\` (
                \`id\` bigint NOT NULL AUTO_INCREMENT,
                \`sessionId\` varchar(36) NOT NULL,
                \`version\` int NOT NULL,
                \`scoringVersion\` int NOT NULL,
                \`scores\` json NOT NULL,
                \`confirmedAt\` datetime(3) NOT NULL,
                UNIQUE INDEX \`IDX_score_confirmations_session_version\` (\`sessionId\`, \`version\`),
                PRIMARY KEY (\`id\`)
            ) ENGINE = InnoDB
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX \`IDX_score_confirmations_session_version\` ON \`score_confirmations\`
        `);
    await queryRunner.query(`
            DROP TABLE \`score_confirmations\`
        `);
  }
}
