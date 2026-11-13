import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExamTaskBuildStatus1794585571792 implements MigrationInterface {
  name = 'AddExamTaskBuildStatus1794585571792';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE \`exam_task_builds\`
                ADD \`seq\` int NOT NULL DEFAULT 0,
                ADD \`status\` varchar(20) NOT NULL DEFAULT 'review',
                ADD \`templateRef\` varchar(200) NOT NULL DEFAULT '',
                ADD \`fetchedAt\` datetime(3) NULL,
                MODIFY \`readme\` mediumtext NULL,
                MODIFY \`facilitator\` json NULL,
                MODIFY \`candidateHashes\` json NULL
        `);
    await queryRunner.query(`
            UPDATE \`exam_task_builds\` SET \`fetchedAt\` = \`cachedAt\`
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DELETE FROM \`exam_task_builds\` WHERE \`readme\` IS NULL OR \`facilitator\` IS NULL OR \`candidateHashes\` IS NULL
        `);
    await queryRunner.query(`
            ALTER TABLE \`exam_task_builds\`
                DROP COLUMN \`fetchedAt\`,
                DROP COLUMN \`templateRef\`,
                DROP COLUMN \`status\`,
                DROP COLUMN \`seq\`,
                MODIFY \`readme\` mediumtext NOT NULL,
                MODIFY \`facilitator\` json NOT NULL,
                MODIFY \`candidateHashes\` json NOT NULL
        `);
  }
}
