import type { ProjectMode, ProjectStage, ProjectSubmissionSummary, UserProjectStatus } from './project';

export type ResourceKind = 'VIDEO' | 'ARTICLE' | 'DOCUMENTATION';
export type ProgressStatus = 'LOCKED' | 'ACTIVE' | 'COMPLETED';
export type PathNodeStatus = 'completed' | 'active' | 'locked';
export type LearningNodeType = 'LESSON' | 'PROJECT';

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  type: ResourceKind;
  isPrimary: boolean;
}

export interface LearningNodeProjectSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  stage: ProjectStage;
  mode: ProjectMode;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  roleId: string | null;
  isAiReviewPilot: boolean;
  requiresAutomatedTests?: boolean;
  requiresGitHubActionsEvidence: boolean;
}

export interface LearningNode {
  id: string;
  order: number;
  nodeType?: LearningNodeType;
  projectId?: string | null;
  isProgressionRequirement?: boolean;
  project?: LearningNodeProjectSummary | null;
  title: string;
  icon: string;
  technologies: string[];
  resources: LearningResource[];
  status?: ProgressStatus;
  projectStage?: ProjectStage;
  projectMode?: ProjectMode;
  projectStatus?: UserProjectStatus;
  description?: string;
  isAiReviewPilot?: boolean;
  requiresAutomatedTests?: boolean;
  requiresGitHubActionsEvidence?: boolean;
  approvedAt?: string | null;
  latestSubmission?: ProjectSubmissionSummary | null;
}

export type ProgressNode = Omit<LearningNode, 'status'> & {
  status: ProgressStatus;
};

export interface PathNodeData {
  id: string;
  nodeType: LearningNodeType;
  title: string;
  status: PathNodeStatus;
  icon: string;
  description?: string;
  position: 'left' | 'right';
  isProgressionRequirement: boolean;
  projectId?: string | null;
  projectStage?: ProjectStage;
  projectStatus?: UserProjectStatus;
  isAiReviewPilot?: boolean;
}

export interface PathNodeProps {
  node: PathNodeData;
  isFirstActive: boolean;
}

export interface VideoCardProps {
  title: string;
  nodeId: string;
  nodeTitle: string;
  videoUrl: string | null;
  isLocked: boolean;
  isActive: boolean;
}
