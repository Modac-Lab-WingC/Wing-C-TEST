import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReportDisplayNumbers1794422089009 implements MigrationInterface {
  name = 'CreateReportDisplayNumbers1794422089009';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'CREATE TABLE `report_display_numbers` (`displayNumber` int NOT NULL AUTO_INCREMENT, `sessionId` varchar(36) NOT NULL, `assignedAt` datetime(3) NOT NULL, UNIQUE INDEX `UQ_report_display_numbers_session` (`sessionId`), PRIMARY KEY (`displayNumber`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `report_display_numbers`');
  }
}
