
import type { LearningNode } from './learningPath';

export interface RoleTargetPath {
  id: string;
  title: string;
  description: string;
  salary: string;
  complexity: string;
  employers: string[];
  fresherDemand: number;
  technologiesJson: Array<Pick<LearningNode, 'title' | 'technologies' | 'nodeType'>>;
  role: { availability: boolean };
}

export interface RoleStack {
  id: string;
  title: string;
  description: string;
  salary: string;
  complexity: string;
  employers: string[];
  fresherDemand: number;
  availability: boolean;
  hasLearningNodes: boolean;
  techStack: string;
}

export interface RoleStackCardProps {
  role: RoleStack;
  onSelect: (pathId: string) => void;
  isLoading: boolean;
}
