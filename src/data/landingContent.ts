export interface HeroPathMilestone {
  stage: string;
  title: string;
  detail: string;
  status: 'completed' | 'active' | 'locked';
  icon: string;
}

export interface HeroPathPreview {
  id: 'fullstack' | 'ai' | 'ml';
  tabLabel: string;
  roleTitle: string;
  readinessPercent: number;
  readinessNote: string;
  milestones: HeroPathMilestone[];
}

export interface CareerPathCard {
  id: 'fullstack' | 'ai' | 'ml';
  category: string;
  title: string;
  summary: string;
  specializations: string[];
  capstoneLabel: string;
  accentColor: 'blue' | 'slate' | 'emerald';
}

export interface WorkflowStep {
  id: 'role' | 'assess' | 'project';
  number: string;
  title: string;
  summary: string;
}

export interface RoleComparisonRow {
  stack: string;
  demandScore: number;
  coreTools: string;
}

export interface RubricCheckItem {
  criterion: string;
  status: 'MET' | 'REQUIRED';
}

export const navLinks = [
  { href: 'paths', label: 'Career Paths' },
  { href: 'workflow', label: 'How It Works' },
] as const;

export const heroPathPreviews: HeroPathPreview[] = [
  {
    id: 'fullstack',
    tabLabel: 'Full-Stack',
    roleTitle: 'Full-Stack Developer',
    readinessPercent: 68,
    readinessNote: '4 / 6 nodes',
    milestones: [
      {
        stage: 'NODE 03',
        title: 'TypeScript & Frontend Systems',
        detail: '3-stage assessment passed',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'FS-0 PROJECT',
        title: 'E-Commerce Application',
        detail: 'API, auth, DB & tests',
        status: 'active',
        icon: 'code_blocks',
      },
      {
        stage: 'NODE 05',
        title: 'Production Architecture',
        detail: 'Unlocks after FS-0',
        status: 'locked',
        icon: 'lock',
      },
    ],
  },
  {
    id: 'ai',
    tabLabel: 'AI Engineer',
    roleTitle: 'AI Engineer',
    readinessPercent: 60,
    readinessNote: '3 / 5 nodes',
    milestones: [
      {
        stage: 'NODE 02',
        title: 'Python & LLM Workflows',
        detail: '3-stage assessment passed',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'FS-0 PROJECT',
        title: 'Retrieval & Agent App',
        detail: 'RAG pipeline & evals',
        status: 'active',
        icon: 'code_blocks',
      },
      {
        stage: 'NODE 04',
        title: 'Reliability & Evaluation',
        detail: 'Unlocks after FS-0',
        status: 'locked',
        icon: 'lock',
      },
    ],
  },
  {
    id: 'ml',
    tabLabel: 'ML Engineer',
    roleTitle: 'ML Engineer',
    readinessPercent: 60,
    readinessNote: '3 / 5 nodes',
    milestones: [
      {
        stage: 'NODE 02',
        title: 'Math & Data Prep',
        detail: '3-stage assessment passed',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'FS-0 PROJECT',
        title: 'Training Pipeline',
        detail: 'Features, metrics & repo',
        status: 'active',
        icon: 'code_blocks',
      },
      {
        stage: 'NODE 04',
        title: 'Model Serving',
        detail: 'Unlocks after FS-0',
        status: 'locked',
        icon: 'lock',
      },
    ],
  },
];

export const careerPaths: CareerPathCard[] = [
  {
    id: 'fullstack',
    category: 'WEB ENGINEERING',
    title: 'Full-Stack Developer',
    summary: 'Build React UIs, REST APIs, relational databases, auth, and tests.',
    specializations: ['TypeScript / MERN', 'Java Spring Boot', 'Python Django / FastAPI'],
    capstoneLabel: 'E-Commerce & Task Manager',
    accentColor: 'blue',
  },
  {
    id: 'ai',
    category: 'APPLIED AI',
    title: 'AI Engineer',
    summary: 'Build LLM applications with retrieval pipelines, structured outputs, and evals.',
    specializations: ['Python', 'LLM Workflows', 'Retrieval & RAG', 'Evaluations'],
    capstoneLabel: 'Retrieval & Agent Service',
    accentColor: 'slate',
  },
  {
    id: 'ml',
    category: 'MACHINE LEARNING',
    title: 'ML Engineer',
    summary: 'Build feature pipelines, train supervised models, and deploy ML services.',
    specializations: ['Python & Math', 'Feature Pipelines', 'Supervised ML', 'Serving'],
    capstoneLabel: 'Training & Serving Pipeline',
    accentColor: 'emerald',
  },
];

export const workflowSteps: WorkflowStep[] = [
  {
    id: 'role',
    number: '01',
    title: 'Pick a role & stack',
    summary: 'Compare demand, complexity, and tech stacks before starting.',
  },
  {
    id: 'assess',
    number: '02',
    title: 'Pass 3-stage assessments',
    summary: 'Clear Easy, Medium, and Advanced checks to unlock the next node.',
  },
  {
    id: 'project',
    number: '03',
    title: 'Ship reviewed projects',
    summary: 'Submit public GitHub repos checked against a technical rubric.',
  },
];

export const roleComparisonRows: RoleComparisonRow[] = [
  {
    stack: 'TypeScript & MERN',
    demandScore: 88,
    coreTools: 'React · Node.js · PostgreSQL',
  },
  {
    stack: 'Java & Spring Boot',
    demandScore: 84,
    coreTools: 'Java · Spring Security · JPA',
  },
  {
    stack: 'Python & FastAPI',
    demandScore: 82,
    coreTools: 'Python · FastAPI · Pytest',
  },
];

export const assessmentStagesPreview = [
  { stage: 'EASY', status: 'Passed' },
  { stage: 'MEDIUM', status: 'Passed' },
  { stage: 'ADVANCED', status: 'Active' },
] as const;

export const rubricCheckItems: RubricCheckItem[] = [
  { criterion: 'Functional Completeness', status: 'MET' },
  { criterion: 'API Design', status: 'MET' },
  { criterion: 'Auth & Authorization', status: 'MET' },
  { criterion: 'Automated Tests', status: 'REQUIRED' },
];
