export type ProjectStage = 'FS_0' | 'FS_1';
export type ProjectMode = 'INDIVIDUAL' | 'GROUP';
export type ProjectStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type UserProjectStatus =
  | 'LOCKED'
  | 'NOT_SUBMITTED'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'RESUBMITTED'
  | 'APPROVED';

export type ProjectSubmissionStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'RESUBMITTED'
  | 'APPROVED';

export type AiReviewStatus =
  | 'NOT_REQUIRED'
  | 'SKIPPED_UNVERIFIED'
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED';

export type AiReviewVerdict = 'LOOKS_CLEAR' | 'NEEDS_ATTENTION' | 'INCOMPLETE';

export interface AiRubricEvaluation {
  criterionKey: string;
  criterionTitle: string;
  status: 'MET' | 'PARTIALLY_MET' | 'NOT_MET' | 'UNABLE_TO_VERIFY';
  rationale: string;
  evidencePaths: string[];
}

export interface AiImprovementSuggestion {
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  title: string;
  detail: string;
  filePath: string | null;
}

export interface AiCodeReviewReport {
  verdict: AiReviewVerdict;
  summary: string;
  rubricEvaluations: AiRubricEvaluation[];
  strengths: string[];
  improvementSuggestions: AiImprovementSuggestion[];
  securityAndQualityFlags: string[];
  previousFeedbackStatus: 'NOT_APPLICABLE' | 'ADDRESSED' | 'PARTIALLY_ADDRESSED' | 'NOT_ADDRESSED';
  previousFeedbackSummary: string | null;
  metadata: {
    commitSha: string;
    branchName: string;
    model: string;
    promptVersion: string;
    analysisMode: 'SINGLE_PASS' | 'MAP_REDUCE' | 'EMPTY_REPO';
    totalRepoFiles: number;
    reviewableFilesCount: number;
    inspectedFiles: Array<{
      path: string;
      charsRead: number;
      originalLength: number;
      truncated: boolean;
    }>;
    treeTruncated: boolean;
    ciEvidence: {
      checked: boolean;
      totalRuns: number;
      hasSuccessfulRun: boolean;
      runs: Array<{
        name: string;
        status: string | null;
        conclusion: string | null;
        htmlUrl: string | null;
      }>;
      warning?: string;
    } | null;
    requiredChecks?: {
      automatedTests: boolean;
      gitHubActionsCi: boolean;
    };
    warnings: string[];
    generatedAt: string;
  };
}

export type RubricDimension =
  | 'FUNCTIONAL_COMPLETENESS'
  | 'CODE_ORGANIZATION'
  | 'REACT_IMPLEMENTATION'
  | 'BACKEND_ARCHITECTURE'
  | 'API_DESIGN'
  | 'DATABASE_DESIGN'
  | 'AUTH_AND_AUTHZ'
  | 'INPUT_VALIDATION'
  | 'ERROR_HANDLING'
  | 'SECURITY_FUNDAMENTALS'
  | 'TESTING'
  | 'MAINTAINABILITY'
  | 'DEPLOYMENT'
  | 'DOCUMENTATION';

export interface RubricCriterion {
  key: string;
  title: string;
  dimension: RubricDimension;
  description: string;
  required: boolean;
}

export interface ProjectReferenceResource {
  title: string;
  url: string;
  type: 'DOCUMENTATION' | 'ARTICLE' | 'VIDEO' | 'REPOSITORY';
}

export interface ProjectSubmissionSummary {
  id: string;
  version: number;
  repositoryUrl: string;
  branchName: string | null;
  commitSha: string | null;
  repoVerificationStatus: 'VERIFIED' | 'UNVERIFIED_UNAVAILABLE';
  liveUrl: string | null;
  notes?: string | null;
  status: ProjectSubmissionStatus;
  decisionNote: string | null;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface PathProjectSummary {
  nodeId: string;
  projectId: string;
  slug: string;
  title: string;
  description: string;
  stage: ProjectStage;
  mode: ProjectMode;
  order: number;
  isProgressionRequirement: boolean;
  isAiReviewPilot: boolean;
  requiresAutomatedTests?: boolean;
  requiresGitHubActionsEvidence?: boolean;
  status: UserProjectStatus;
  unlocked?: boolean;
  approvedAt: string | null;
  latestSubmission: ProjectSubmissionSummary | null;
}

export interface ProjectDetailResponse {
  path: { id: string; title: string };
  project: {
    id: string;
    slug: string;
    title: string;
    description: string;
    problemStatement: string;
    learningObjectives: string[];
    prerequisites: string[];
    functionalRequirements: string[];
    technicalRequirements: string[];
    constraints: string[];
    expectedDeliverables: string[];
    evaluationRubric: RubricCriterion[];
    referenceResources: ProjectReferenceResource[];
    submissionInstructions: string;
    stage: ProjectStage;
    mode: ProjectMode;
    status: ProjectStatus;
    isAiReviewPilot: boolean;
    requiresAutomatedTests?: boolean;
    requiresGitHubActionsEvidence: boolean;
  };
  association: {
    nodeId: string;
    order: number;
    stage: ProjectStage;
    isProgressionRequirement: boolean;
  };
  progress: {
    id: string;
    status: UserProjectStatus;
    unlocked: boolean;
    approvedAt: string | null;
    latestSubmissionId: string | null;
  };
  submissions: Array<ProjectSubmissionSummary & {
    repoOwner: string;
    repoName: string;
    repoMetadataJson?: Record<string, unknown> | null;
  }>;
}

export interface AdminProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  problemStatement: string;
  learningObjectives: string[];
  prerequisites: string[];
  functionalRequirements: string[];
  technicalRequirements: string[];
  constraints: string[];
  expectedDeliverables: string[];
  evaluationRubric: RubricCriterion[];
  referenceResources: ProjectReferenceResource[];
  submissionInstructions: string;
  stage: ProjectStage;
  mode: ProjectMode;
  status: ProjectStatus;
  roleId: string | null;
  role?: { id: string; title: string } | null;
  isAiReviewPilot: boolean;
  requiresAutomatedTests?: boolean;
  requiresGitHubActionsEvidence: boolean;
  createdAt: string;
  updatedAt: string;
  counts?: { pathLinks: number; submissions: number };
  pathLinks?: Array<{
    nodeId: string;
    pathId: string;
    order: number;
    stage: ProjectStage;
    isProgressionRequirement: boolean;
    path: { id: string; title: string };
  }>;
}

export interface AdminSubmissionRow {
  id: string;
  version: number;
  isLatest: boolean;
  repositoryUrl: string;
  repoOwner: string;
  repoName: string;
  branchName: string | null;
  commitSha: string | null;
  repoVerificationStatus: 'VERIFIED' | 'UNVERIFIED_UNAVAILABLE';
  aiReviewStatus: AiReviewStatus;
  aiReviewVerdict: AiReviewVerdict | null;
  aiReviewJson: AiCodeReviewReport | null;
  aiReviewError: string | null;
  aiReviewedAt: string | null;
  liveUrl: string | null;
  notes: string | null;
  status: ProjectSubmissionStatus;
  decisionNote: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  student: { id: string; email: string; name: string };
  project: {
    id: string;
    title: string;
    stage: ProjectStage;
    isAiReviewPilot: boolean;
    requiresAutomatedTests?: boolean;
    requiresGitHubActionsEvidence?: boolean;
  };
  path: { id: string; title: string };
  nodeId: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const STAGE_LABELS: Record<ProjectStage, string> = {
  FS_0: 'FS-0 · Full-Stack Core',
  FS_1: 'FS-1 · Early-Stage Startup Engineer',
};

export const PROJECT_STATUS_META: Record<UserProjectStatus, { label: string; badgeClass: string }> = {
  LOCKED: { label: 'Locked', badgeClass: 'bg-surface-container text-on-surface-variant' },
  NOT_SUBMITTED: { label: 'Ready to submit', badgeClass: 'bg-primary-fixed text-primary' },
  SUBMITTED: { label: 'Submitted', badgeClass: 'bg-info/15 text-info' },
  UNDER_REVIEW: { label: 'Under review', badgeClass: 'bg-tertiary/15 text-tertiary' },
  CHANGES_REQUESTED: { label: 'Changes requested', badgeClass: 'bg-error-container text-on-error-container' },
  RESUBMITTED: { label: 'Resubmitted', badgeClass: 'bg-info/15 text-info' },
  APPROVED: { label: 'Approved', badgeClass: 'bg-secondary-container text-on-secondary-container' },
};
