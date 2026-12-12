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
  pathProjectId: string;
  projectId: string;
  slug: string;
  title: string;
  description: string;
  stage: ProjectStage;
  mode: ProjectMode;
  nodeId: string | null;
  nodeTitle: string | null;
  nodeStatus?: string | null;
  order: number;
  isProgressionRequirement: boolean;
  requireNodeAssessmentBeforeSubmit: boolean;
  isAiReviewPilot: boolean;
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
    requiresGitHubActionsEvidence: boolean;
  };
  association: {
    pathProjectId: string;
    nodeId: string | null;
    nodeTitle: string | null;
    nodeStatus: string | null;
    order: number;
    stage: ProjectStage;
    isProgressionRequirement: boolean;
    requireNodeAssessmentBeforeSubmit: boolean;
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
  isAiReviewPilot: boolean;
  requiresGitHubActionsEvidence: boolean;
  createdAt: string;
  updatedAt: string;
  counts?: { pathLinks: number; submissions: number };
  pathLinks?: Array<{
    id: string;
    pathId: string;
    nodeId: string | null;
    order: number;
    stage: ProjectStage;
    isProgressionRequirement: boolean;
    path: { id: string; title: string };
    node: { id: string; title: string } | null;
  }>;
}

export interface AdminPathProjectsResponse {
  path: {
    id: string;
    title: string;
    roleId: string;
    nodes: Array<{ id: string; title: string; order: number }>;
  };
  pathProjects: Array<{
    id: string;
    projectId: string;
    nodeId: string | null;
    order: number;
    stage: ProjectStage;
    isProgressionRequirement: boolean;
    requireNodeAssessmentBeforeSubmit: boolean;
    submissionCount: number;
    project: {
      id: string;
      slug: string;
      title: string;
      stage: ProjectStage;
      status: ProjectStatus;
      mode: ProjectMode;
      isAiReviewPilot: boolean;
    };
    node: { id: string; title: string } | null;
  }>;
  availableProjects: Array<{
    id: string;
    slug: string;
    title: string;
    stage: ProjectStage;
    status: ProjectStatus;
    mode: ProjectMode;
    isAiReviewPilot: boolean;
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
  liveUrl: string | null;
  notes: string | null;
  status: ProjectSubmissionStatus;
  decisionNote: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  student: { id: string; email: string; name: string };
  project: { id: string; title: string; stage: ProjectStage; isAiReviewPilot: boolean };
  pathProject: {
    id: string;
    order: number;
    isProgressionRequirement: boolean;
    path: { id: string; title: string };
    node: { id: string; title: string } | null;
  };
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
