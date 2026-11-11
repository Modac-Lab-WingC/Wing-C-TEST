import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssistantSessionGateway } from '#application/service/assistant/assistant-session-gateway.js';
import { AssistantService } from '#application/service/assistant/assistant.service.js';
import { AssistantToolbox } from '#application/service/assistant/assistant-toolbox.js';
import { ExamPreviewService } from '#application/service/exam/exam-preview.service.js';
import { ExamService } from '#application/service/exam/exam.service.js';
import { ExamRunService } from '#application/service/exam/exam-run.service.js';
import { FacilitatorService } from '#application/service/exam/facilitator.service.js';
import { WorkspaceFileOperationsService } from '#application/service/exam/workspace-file-operations.service.js';
import { SubmissionArchiver } from '#application/service/exam/submission-archiver.js';
import { WorkspaceService } from '#application/service/exam/workspace.service.js';
import { LLM_CLIENT } from '#domain/repository/assistant/llm-client.repository.js';
import { EXAM_PACKAGE_REPOSITORY } from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_PREVIEW_RUNNER } from '#domain/repository/exam/exam-preview.repository.js';
import { EXAM_RECORD_REPOSITORY } from '#domain/repository/exam/exam-record.repository.js';
import { EXAM_RUNNER } from '#domain/repository/exam/exam-runner.repository.js';
import { EXAM_SESSION_REPOSITORY } from '#domain/repository/exam/exam-session.repository.js';
import { WORKSPACE_FILES } from '#domain/repository/exam/workspace-files.repository.js';
import { GeminiLlmClient } from '#infrastructure/assistant/gemini-llm-client.js';
import { DockerExamRunner } from '#infrastructure/exam/docker-exam-runner.js';
import { DockerImageLoader } from '#infrastructure/exam/docker-image-loader.js';
import { DockerPreviewRunner } from '#infrastructure/exam/docker-preview-runner.js';
import { ExamRuntimeConfig } from '#infrastructure/exam/exam-runtime.config.js';
import { ExamPreviewConfig } from '#infrastructure/exam/exam-preview.config.js';
import { FsExamPackageRepository } from '#infrastructure/exam/fs-exam-package.repository.js';
import { FsExamSessionRepository } from '#infrastructure/exam/fs-exam-session.repository.js';
import { FsWorkspaceFiles } from '#infrastructure/exam/fs-workspace-files.js';
import { ExamAssistantTurnOrmEntity } from '#infrastructure/persistence/exam/exam-assistant-turn.orm-entity.js';
import { ExamSessionIndexOrmEntity } from '#infrastructure/persistence/exam/exam-session-index.orm-entity.js';
import { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';
import { TypeOrmExamRecordRepository } from '#infrastructure/persistence/exam/typeorm-exam-record.repository.js';
import { AssistantController } from '#presentation/controller/assistant/assistant.controller.js';
import { ExamController } from '#presentation/controller/exam/exam.controller.js';
import { ExamPreviewController } from '#presentation/controller/exam/exam-preview.controller.js';
import { ExamSessionController } from '#presentation/controller/exam/exam-session.controller.js';
import { WorkspaceFileController } from '#presentation/controller/exam/workspace-file.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([ExamAssistantTurnOrmEntity, ExamSubmissionOrmEntity, ExamSessionIndexOrmEntity])],
  controllers: [
    ExamController,
    ExamSessionController,
    WorkspaceFileController,
    ExamPreviewController,
    AssistantController,
  ],
  providers: [
    ExamRuntimeConfig,
    DockerImageLoader,
    { provide: EXAM_RECORD_REPOSITORY, useClass: TypeOrmExamRecordRepository },
    SubmissionArchiver,
    AssistantSessionGateway,
    ExamPreviewConfig,
    { provide: EXAM_PREVIEW_RUNNER, useClass: DockerPreviewRunner },
    { provide: EXAM_PACKAGE_REPOSITORY, useClass: FsExamPackageRepository },
    { provide: EXAM_SESSION_REPOSITORY, useClass: FsExamSessionRepository },
    { provide: EXAM_RUNNER, useClass: DockerExamRunner },
    { provide: WORKSPACE_FILES, useClass: FsWorkspaceFiles },
    { provide: LLM_CLIENT, useClass: GeminiLlmClient },
    ExamService,
    FacilitatorService,
    WorkspaceService,
    WorkspaceFileOperationsService,
    ExamRunService,
    ExamPreviewService,
    AssistantToolbox,
    AssistantService,
  ],
})
export class ExamModule {}
