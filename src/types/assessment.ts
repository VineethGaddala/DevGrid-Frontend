export type AssessmentDifficulty = 'EASY' | 'MEDIUM' | 'ADVANCED';

export interface AssessmentQuestionOption {
  id: string;
  text: string;
}

export interface SafeAssessmentQuestion {
  id: string;
  type: 'CONCEPTUAL_MCQ' | 'CODE_OUTPUT_MCQ' | 'DEBUGGING_MCQ';
  prompt: string;
  codeSnippet?: string;
  options: AssessmentQuestionOption[];
}

export interface AssessmentStatus {
  available: boolean;
  reason?: string;
  assessmentId?: string;
  bankRevision?: number;
  completedStages?: AssessmentDifficulty[];
  nextStage?: AssessmentDifficulty | null;
  resumeStage?: AssessmentDifficulty | null;
  activeStageAttemptId?: string | null;
  mastered?: boolean;
  thresholds: Array<{ difficulty: AssessmentDifficulty; totalQuestions: number; requiredCorrect: number }>;
}

export interface AssessmentStage {
  stageAttemptId: string;
  difficulty: AssessmentDifficulty;
  attemptNumber: number;
  totalQuestions: number;
  requiredCorrect: number;
  questions: SafeAssessmentQuestion[];
  resumed: boolean;
  integrityMode: 'PROCTOR_LITE';
  integrityViolationCount: number;
  warningRemaining: boolean;
}

export interface AssessmentResult {
  stageAttemptId: string;
  difficulty: AssessmentDifficulty;
  score: number | null;
  totalQuestions: number;
  requiredCorrect: number;
  passed: boolean;
  nextStage: AssessmentDifficulty | null;
  nodeCompleted: boolean;
  nodeId: string;
  failureReason: 'SCORE' | 'INTEGRITY_VIOLATION' | null;
  integrityViolationCount: number;
  retryAvailableAt?: string | null;
}

export type AssessmentIntegrityEventType =
  | 'FULLSCREEN_EXIT'
  | 'PAGE_HIDDEN'
  | 'WINDOW_BLUR'
  | 'ASSESSMENT_EXIT'
  | 'COPY_ATTEMPT'
  | 'CONTEXT_MENU_ATTEMPT'
  | 'BLOCKED_SHORTCUT';

export interface AssessmentIntegrityEventResponse {
  integrityViolationCount: number;
  action: 'RECORDED' | 'WARN' | 'STAGE_FAILED';
  stageStatus: 'IN_PROGRESS' | 'PASSED' | 'FAILED';
  retryAvailableAt?: string | null;
}
