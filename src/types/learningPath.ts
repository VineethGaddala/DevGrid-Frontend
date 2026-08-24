import type { DecodedTokenPayload } from './authTypes';

export type ResourceKind = 'VIDEO' | 'ARTICLE' | 'DOCUMENTATION';
export type ProgressStatus = 'LOCKED' | 'ACTIVE' | 'COMPLETED';
export type PathNodeStatus = 'completed' | 'active' | 'locked';

export interface LearningResource {
  title: string;
  url: string;
  type: ResourceKind;
}

export interface LearningTechnology {
  order: number;
  name: string;
  icon: string;
  resources: LearningResource[];
  status?: ProgressStatus;
}

export type ProgressTechnology = Omit<LearningTechnology, 'status'> & {
  status: ProgressStatus;
};

export interface PathNodeData {
  id: string;
  title: string;
  status: PathNodeStatus;
  icon: string;
  description?: string;
  position: 'left' | 'right';
}

export interface PathNodeProps {
  node: PathNodeData;
  isFirstActive: boolean;
  user: DecodedTokenPayload | null;
}

export interface VideoCardProps {
  title: string;
  technologyName: string;
  videoUrl: string | null;
  isLocked: boolean;
  isActive: boolean;
  userTechRole?: string | null;
}

export interface ProgressUpdateResponse {
  updated: boolean;
  completedTechnology?: string;
  nextTechnology?: string | null;
}
