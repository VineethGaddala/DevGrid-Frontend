
export type Complexity = "Intermediate" | "Advanced";

export interface RoleStack {
  id?: string;
  title: string;
  description?: string;
  salary: string;
  complexity: Complexity;
  demand: string;
  fresherOpps: string;
  fresherOppsIcon?: string;
  employers?: string;
  bestEmployers?: string;
  availability: boolean;
  techStack?: string;
}
