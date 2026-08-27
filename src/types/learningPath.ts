import type { DecodedTokenPayload } from './authTypes';

export type ResourceKind = 'VIDEO' | 'ARTICLE' | 'DOCUMENTATION';
export type ProgressStatus = 'LOCKED' | 'ACTIVE' | 'COMPLETED';
export type PathNodeStatus = 'completed' | 'active' | 'locked';

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  type: ResourceKind;
  isPrimary: boolean;
}

export interface LearningNode {
  id: string;
  order: number;
  title: string;
  icon: string;
  technologies: string[];
  resources: LearningResource[];
  status?: ProgressStatus;
}

export type ProgressNode = Omit<LearningNode, 'status'> & {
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
  nodeId: string;
  nodeTitle: string;
  videoUrl: string | null;
  isLocked: boolean;
  isActive: boolean;
  userTechRole?: string | null;
}
