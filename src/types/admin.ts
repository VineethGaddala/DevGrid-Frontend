import type { LearningNode } from './learningPath';
import type { RoleOption, RoleSummary } from './roleTypes';

export type AdminRoleSummary = RoleSummary;
export type AdminRoleOption = RoleOption;

export interface AdminPath {
  id: string;
  title: string;
  description: string;
  complexity: string;
  salary: string;
  employers: string[];
  fresherDemand: number;
  roleId: string;
  role?: { title: string };
  technologiesJson: LearningNode[];
}
