
export type Complexity = "Intermediate" | "Advanced";

export interface RoleStack {
  title: string;
  techStack: string;
  salary: string;
  complexity: Complexity;
  demand: string;
  fresherOpps: string;
  fresherOppsIcon?: string;
  bestEmployers: string;
  availability: boolean;
}
