import type { LearningTechnology } from './learningPath';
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
  roleId: string;
  role?: { title: string };
  technologiesJson: LearningTechnology[];
}
