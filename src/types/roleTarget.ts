
import type { LearningTechnology } from './learningPath';

export interface RoleTargetPath {
  id: string;
  title: string;
  description: string;
  salary: string;
  complexity: string;
  employers: string[];
  technologiesJson: Array<Pick<LearningTechnology, 'name'>>;
}

export interface RoleStack {
  id: string;
  title: string;
  description: string;
  salary: string;
  complexity: string;
  employers: string[];
  availability: boolean;
  techStack: string;
}

export interface RoleStackCardProps {
  role: RoleStack;
  onSelect: (pathId: string) => void;
  isLoading: boolean;
}
