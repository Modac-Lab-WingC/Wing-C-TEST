import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssistantSessionGateway } from '#application/service/assistant/assistant-session-gateway.js';
import { AssistantService } from '#application/service/assistant/assistant.service.js';
import { AssistantToolbox } from '#application/service/assistant/assistant-toolbox.js';
import { ExamPreviewService } from '#application/service/exam/exam-preview.service.js';
import { ExamTerminalService } from '#application/service/exam/exam-terminal.service.js';
import { ExamService } from '#application/service/exam/exam.service.js';
import { ExamStartService } from '#application/service/exam/exam-start.service.js';
import { ExamRunService } from '#application/service/exam/exam-run.service.js';
import { FacilitatorQuestionMatcher } from '#application/service/exam/facilitator-question-matcher.js';
import { FacilitatorService } from '#application/service/exam/facilitator.service.js';
import { ProblemHintService } from '#application/service/exam/problem-hint.service.js';
import { ReflectionService } from '#application/service/exam/reflection.service.js';
import { ReflectionSourceLoader } from '#application/service/exam/reflection-source.js';
import { ReflectionWorkspaceReader } from '#application/service/exam/reflection-workspace.js';
import { ReflectionWriter } from '#application/service/exam/reflection-writer.js';
import { WorkspaceFileOperationsService } from '#application/service/exam/workspace-file-operations.service.js';
import { SessionAuthorizationService } from '#application/service/exam/session-authorization.service.js';
import { SessionRunner } from '#application/service/exam/session-runner.js';
import { SessionViewer } from '#application/service/exam/session-viewer.js';
import { SessionWorkspace } from '#application/service/exam/session-workspace.js';
import { SubmissionArchiver } from '#application/service/exam/submission-archiver.js';
import { StageOneResolution } from '#application/service/exam/stage-one-resolution.js';
import { SubmissionGrading } from '#application/service/exam/submission-grading.js';
import { WorkspaceService } from '#application/service/exam/workspace.service.js';
import { ReportProblemService } from '#application/service/report/report-problem.service.js';
import { ReportRescoreService } from '#application/service/report/report-rescore.service.js';
import { ProcessScoringRecorder } from '#application/service/scoring/process-scoring-recorder.js';
import { ProcessScoringService } from '#application/service/scoring/process-scoring.service.js';
import { ScoringExamContextLoader } from '#application/service/scoring/scoring-exam-context.js';
import { ScoringInputCollector } from '#application/service/scoring/scoring-input-collector.js';
import { ScoringLlmRequester } from '#application/service/scoring/scoring-llm-requester.js';
import { ScoringSourceReader } from '#application/service/scoring/scoring-source-reader.js';
import { LLM_CLIENT } from '#domain/repository/assistant/llm-client.repository.js';
import { REFLECTION_QUESTION_READER } from '#domain/repository/evaluation/reflection-question.repository.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_PREVIEW_RUNNER } from '#domain/repository/exam/exam-preview.repository.js';
import { EXAM_RECORD_REPOSITORY } from '#domain/repository/exam/exam-record.repository.js';
import { EXAM_RUNNER } from '#domain/repository/exam/exam-runner.repository.js';
import { EXAM_SESSION_REPOSITORY } from '#domain/repository/exam/exam-session.repository.js';
import { SESSION_ACCESS_TOKENS } from '#domain/repository/exam/session-access-token.repository.js';
import { REFLECTION_QUESTION_REPOSITORY } from '#domain/repository/exam/reflection-question.repository.js';
import { WORKSPACE_FILES } from '#domain/repository/exam/workspace-files.repository.js';
import { REPORT_POSTING_READER } from '#domain/repository/report/report-posting.repository.js';
import { REPORT_RECORD_REPOSITORY } from '#domain/repository/report/report-record.repository.js';
import { PROCESS_SCORING_REPOSITORY } from '#domain/repository/scoring/process-scoring.repository.js';
import { SCORING_LEVEL_READER, type ScoringLevelReader } from '#domain/repository/scoring/scoring-level.repository.js';
import { SCORING_MODEL_READER } from '#domain/repository/scoring/scoring-model.repository.js';
import { GeminiLlmClient } from '#infrastructure/assistant/gemini-llm-client.js';
import { CryptoSessionAccessTokens } from '#infrastructure/exam/crypto-session-access-tokens.js';
import { DockerExamRunner } from '#infrastructure/exam/docker-exam-runner.js';
import { DockerImageLoader } from '#infrastructure/exam/docker-image-loader.js';
import { ExamImageWarmScheduler } from '#infrastructure/exam/exam-image-warm-scheduler.js';
import { ExamImageWarmer } from '#infrastructure/exam/exam-image-warmer.js';
import { DockerPreviewRunner } from '#infrastructure/exam/docker-preview-runner.js';
import { DockerSandbox } from '#infrastructure/exam/docker-sandbox.js';
import { ExamRuntimeConfig } from '#infrastructure/exam/exam-runtime.config.js';
import { ExamPreviewConfig } from '#infrastructure/exam/exam-preview.config.js';
import { DeliveryFolderLocator } from '#infrastructure/exam/delivery-folder-locator.js';
import { DeliveryVerifier } from '#infrastructure/exam/delivery-verifier.js';
import { FsExamPackageRepository } from '#infrastructure/exam/fs-exam-package.repository.js';
import { TaskApiClient } from '#infrastructure/exam/task-api.client.js';
import { TaskApiConfig } from '#infrastructure/exam/task-api.config.js';
import { TaskApiExamPackageRepository } from '#infrastructure/exam/task-api-exam-package.repository.js';
import { TaskBuildCatalog } from '#infrastructure/exam/task-build-catalog.js';
import { TaskBuildDelivery } from '#infrastructure/exam/task-build-delivery.js';
import { TaskPullClient } from '#infrastructure/exam/task-pull.client.js';
import { TaskPullConfig } from '#infrastructure/exam/task-pull.config.js';
import { TaskPullPoller } from '#infrastructure/exam/task-pull.poller.js';
import { ExamLogRowsLoader } from '#infrastructure/persistence/evaluation/exam-log-rows.loader.js';
import { TypeOrmReflectionQuestionReader } from '#infrastructure/persistence/evaluation/typeorm-reflection-question.reader.js';
import { ExamAssistantTurnOrmEntity } from '#infrastructure/persistence/exam/exam-assistant-turn.orm-entity.js';
import { ExamFacilitatorQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-facilitator-question.orm-entity.js';
import { ExamMaterialRequestOrmEntity } from '#infrastructure/persistence/exam/exam-material-request.orm-entity.js';
import { ExamProblemRevealOrmEntity } from '#infrastructure/persistence/exam/exam-problem-reveal.orm-entity.js';
import { ExamReflectionQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-reflection-question.orm-entity.js';
import { ExamSessionOrmEntity } from '#infrastructure/persistence/exam/exam-session.orm-entity.js';
import { ExamStarterFileOrmEntity } from '#infrastructure/persistence/exam/exam-starter-file.orm-entity.js';
import { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';
import { ExamTaskBuildOrmEntity } from '#infrastructure/persistence/exam/exam-task-build.orm-entity.js';
import { ExamWorkspaceFileOrmEntity } from '#infrastructure/persistence/exam/exam-workspace-file.orm-entity.js';
import { StarterFileCache } from '#infrastructure/persistence/exam/starter-file-cache.js';
import { TaskBuildCache } from '#infrastructure/persistence/exam/task-build-cache.js';
import { TypeOrmExamRecordRepository } from '#infrastructure/persistence/exam/typeorm-exam-record.repository.js';
import { TypeOrmExamSessionRepository } from '#infrastructure/persistence/exam/typeorm-exam-session.repository.js';
import { TypeOrmReflectionQuestionRepository } from '#infrastructure/persistence/exam/typeorm-reflection-question.repository.js';
import { TypeOrmWorkspaceFiles } from '#infrastructure/persistence/exam/typeorm-workspace-files.repository.js';
import { ExamBuildLookup } from '#infrastructure/persistence/report/exam-build-lookup.js';
import { TypeOrmReportRecordRepository } from '#infrastructure/persistence/report/typeorm-report-record.repository.js';
import { ProcessScoringOrmEntity } from '#infrastructure/persistence/scoring/process-scoring.orm-entity.js';
import { TypeOrmProcessScoringRepository } from '#infrastructure/persistence/scoring/typeorm-process-scoring.repository.js';
import { TaskApiPostingReader } from '#infrastructure/report/task-api-posting.reader.js';
import { ConfigScoringLevelReader } from '#infrastructure/scoring/config-scoring-level.reader.js';
import { TaskBuildScoringLevelReader } from '#infrastructure/scoring/task-build-scoring-level.reader.js';
import { ConfigScoringModelReader } from '#infrastructure/scoring/config-scoring-model.reader.js';
import { AssistantController } from '#presentation/controller/assistant/assistant.controller.js';
import { ExamController } from '#presentation/controller/exam/exam.controller.js';
import { ExamPreviewController } from '#presentation/controller/exam/exam-preview.controller.js';
import { ExamTerminalController } from '#presentation/controller/exam/exam-terminal.controller.js';
import { ExamSessionController } from '#presentation/controller/exam/exam-session.controller.js';
import { ProblemHintController } from '#presentation/controller/exam/problem-hint.controller.js';
import { ReflectionController } from '#presentation/controller/exam/reflection.controller.js';
import { ReportProblemController } from '#presentation/controller/report/report-problem.controller.js';
import { ReportRescoreController } from '#presentation/controller/report/report-rescore.controller.js';
import { WorkspaceFileController } from '#presentation/controller/exam/workspace-file.controller.js';

function selectExamPackageRepository(
  config: TaskApiConfig,
  local: FsExamPackageRepository,
  taskApi: TaskApiExamPackageRepository,
): ExamPackageRepository {
  return config.isEnabled() ? taskApi : local;
}

function selectScoringLevelReader(
  config: TaskApiConfig,
  fromConfig: ConfigScoringLevelReader,
  fromBuild: TaskBuildScoringLevelReader,
): ScoringLevelReader {
  return config.isEnabled() ? fromBuild : fromConfig;
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ExamAssistantTurnOrmEntity,
      ExamSubmissionOrmEntity,
      ExamSessionOrmEntity,
      ExamMaterialRequestOrmEntity,
      ExamFacilitatorQuestionOrmEntity,
      ExamProblemRevealOrmEntity,
      ExamReflectionQuestionOrmEntity,
      ExamWorkspaceFileOrmEntity,
      ExamStarterFileOrmEntity,
      ExamTaskBuildOrmEntity,
      ProcessScoringOrmEntity,
    ]),
  ],
  controllers: [
    ExamController,
    ExamSessionController,
    ProblemHintController,
    WorkspaceFileController,
    ExamPreviewController,
    ExamTerminalController,
    AssistantController,
    ReflectionController,
    ReportProblemController,
    ReportRescoreController,
  ],
  providers: [
    ExamRuntimeConfig,
    DockerImageLoader,
    ExamImageWarmer,
    ExamImageWarmScheduler,
    DockerSandbox,
    StarterFileCache,
    { provide: EXAM_RECORD_REPOSITORY, useClass: TypeOrmExamRecordRepository },
    SubmissionArchiver,
    AssistantSessionGateway,
    ExamPreviewConfig,
    { provide: EXAM_PREVIEW_RUNNER, useClass: DockerPreviewRunner },
    TaskApiConfig,
    TaskApiClient,
    TaskBuildCache,
    DeliveryFolderLocator,
    DeliveryVerifier,
    TaskBuildCatalog,
    TaskBuildDelivery,
    TaskPullConfig,
    TaskPullClient,
    TaskPullPoller,
    FsExamPackageRepository,
    TaskApiExamPackageRepository,
    {
      provide: EXAM_PACKAGE_REPOSITORY,
      inject: [TaskApiConfig, FsExamPackageRepository, TaskApiExamPackageRepository],
      useFactory: selectExamPackageRepository,
    },
    { provide: EXAM_SESSION_REPOSITORY, useClass: TypeOrmExamSessionRepository },
    { provide: SESSION_ACCESS_TOKENS, useClass: CryptoSessionAccessTokens },
    SessionAuthorizationService,
    { provide: EXAM_RUNNER, useClass: DockerExamRunner },
    { provide: WORKSPACE_FILES, useClass: TypeOrmWorkspaceFiles },
    { provide: LLM_CLIENT, useClass: GeminiLlmClient },
    { provide: REFLECTION_QUESTION_REPOSITORY, useClass: TypeOrmReflectionQuestionRepository },
    ReflectionWorkspaceReader,
    ExamLogRowsLoader,
    ExamBuildLookup,
    { provide: REFLECTION_QUESTION_READER, useClass: TypeOrmReflectionQuestionReader },
    { provide: REPORT_RECORD_REPOSITORY, useClass: TypeOrmReportRecordRepository },
    ConfigScoringLevelReader,
    TaskBuildScoringLevelReader,
    {
      provide: SCORING_LEVEL_READER,
      inject: [TaskApiConfig, ConfigScoringLevelReader, TaskBuildScoringLevelReader],
      useFactory: selectScoringLevelReader,
    },
    ScoringExamContextLoader,
    ScoringSourceReader,
    ScoringInputCollector,
    ScoringLlmRequester,
    { provide: SCORING_MODEL_READER, useClass: ConfigScoringModelReader },
    { provide: PROCESS_SCORING_REPOSITORY, useClass: TypeOrmProcessScoringRepository },
    ProcessScoringRecorder,
    ProcessScoringService,
    { provide: REPORT_POSTING_READER, useClass: TaskApiPostingReader },
    ReportProblemService,
    ReportRescoreService,
    ReflectionSourceLoader,
    ReflectionWriter,
    ReflectionService,
    StageOneResolution,
    SubmissionGrading,
    SessionViewer,
    ExamService,
    ExamStartService,
    ProblemHintService,
    FacilitatorService,
    FacilitatorQuestionMatcher,
    SessionWorkspace,
    SessionRunner,
    WorkspaceService,
    WorkspaceFileOperationsService,
    ExamRunService,
    ExamPreviewService,
    ExamTerminalService,
    AssistantToolbox,
    AssistantService,
  ],
  exports: [EXAM_PACKAGE_REPOSITORY],
})
export class ExamModule {}
