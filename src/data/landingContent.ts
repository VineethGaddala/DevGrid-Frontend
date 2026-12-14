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
  badgeTopTitle: string;
  badgeTopSubtitle: string;
  badgeBottomTitle: string;
  badgeBottomSubtitle: string;
  milestones: HeroPathMilestone[];
}

export interface ProblemPoint {
  icon: string;
  title: string;
  description: string;
}

export interface GuidePillar {
  icon: string;
  title: string;
  description: string;
  tag: string;
}

export interface CareerPathCard {
  id: string;
  icon: string;
  tone: 'blue' | 'violet' | 'green';
  category: string;
  title: string;
  summary: string;
  skills: string[];
  milestoneTrack: string;
}

export interface ProcessStep {
  number: string;
  icon: string;
  title: string;
  copy: string;
  detail: string;
}

export interface SuccessOutcome {
  title: string;
  description: string;
}

export const navLinks = [
  { href: 'problem', label: 'The Problem' },
  { href: 'solution', label: 'Why DevGrid' },
  { href: 'paths', label: 'Career Paths' },
  { href: 'process', label: 'How It Works' },
] as const;

export const authoritySignals = [
  { icon: 'route', label: 'Role-specific roadmaps' },
  { icon: 'flag', label: 'Defined learning milestones' },
  { icon: 'code_blocks', label: 'Practical engineering projects' },
  { icon: 'verified', label: 'Skill validation' },
  { icon: 'groups', label: 'Peer learning & collaboration' },
] as const;

export const heroPathPreviews: HeroPathPreview[] = [
  {
    id: 'fullstack',
    tabLabel: 'Full-Stack',
    roleTitle: 'Full-Stack Developer',
    readinessPercent: 68,
    readinessNote: '4 of 6 milestones validated',
    badgeTopTitle: 'Assessment passed',
    badgeTopSubtitle: 'API & Auth · 92%',
    badgeBottomTitle: 'Project approved',
    badgeBottomSubtitle: 'GitHub rubric verified',
    milestones: [
      {
        stage: 'MILESTONE 01 · COMPLETED',
        title: 'TypeScript & Frontend Systems',
        detail: 'Ordered modules + checkpoint passed',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'MILESTONE 02 · BUILD & SUBMIT',
        title: 'Full-Stack E-Commerce Project',
        detail: 'Auth, relational DB & GitHub review',
        status: 'active',
        icon: 'code_blocks',
      },
      {
        stage: 'MILESTONE 03 · VALIDATION NEXT',
        title: 'Production Architecture Review',
        detail: 'Demonstrate end-to-end readiness',
        status: 'locked',
        icon: 'verified_user',
      },
    ],
  },
  {
    id: 'ai',
    tabLabel: 'AI Engineer',
    roleTitle: 'AI Engineer',
    readinessPercent: 62,
    readinessNote: '3 of 5 milestones validated',
    badgeTopTitle: 'Assessment passed',
    badgeTopSubtitle: 'LLM Patterns · 90%',
    badgeBottomTitle: 'Project approved',
    badgeBottomSubtitle: 'RAG pipeline reviewed',
    milestones: [
      {
        stage: 'MILESTONE 01 · COMPLETED',
        title: 'Python & Model Integration',
        detail: 'Structured workflows + eval basics',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'MILESTONE 02 · BUILD & SUBMIT',
        title: 'Retrieval & Agentic App Build',
        detail: 'Public repository + rubric feedback',
        status: 'active',
        icon: 'smart_toy',
      },
      {
        stage: 'MILESTONE 03 · VALIDATION NEXT',
        title: 'Reliability & Eval Validation',
        detail: 'Prove measurable system quality',
        status: 'locked',
        icon: 'verified_user',
      },
    ],
  },
  {
    id: 'ml',
    tabLabel: 'ML Engineer',
    roleTitle: 'ML Engineer',
    readinessPercent: 58,
    readinessNote: '3 of 5 milestones validated',
    badgeTopTitle: 'Assessment passed',
    badgeTopSubtitle: 'Modeling Core · 89%',
    badgeBottomTitle: 'Project approved',
    badgeBottomSubtitle: 'Pipeline rubric passed',
    milestones: [
      {
        stage: 'MILESTONE 01 · COMPLETED',
        title: 'Math Foundations & Data Prep',
        detail: 'Core concepts + skill check passed',
        status: 'completed',
        icon: 'check',
      },
      {
        stage: 'MILESTONE 02 · BUILD & SUBMIT',
        title: 'End-to-End Training Pipeline',
        detail: 'Feature engineering + reproducible repo',
        status: 'active',
        icon: 'model_training',
      },
      {
        stage: 'MILESTONE 03 · VALIDATION NEXT',
        title: 'Evaluation & Serving Check',
        detail: 'Demonstrate production ML rigor',
        status: 'locked',
        icon: 'verified_user',
      },
    ],
  },
];

export const problemPoints: ProblemPoint[] = [
  {
    icon: 'alt_route',
    title: 'Too many technologies, no clear sequence',
    description:
      'Every search surfaces dozens of competing tools and roadmaps, leaving you overwhelmed about what to learn first, what to skip, and what actually builds on what.',
  },
  {
    icon: 'layers_clear',
    title: 'Tutorial loops instead of projects that matter',
    description:
      'Following passive videos feels productive, yet choosing meaningful projects—and knowing whether they prove real ability—remains frustratingly unclear.',
  },
  {
    icon: 'help_outline',
    title: 'Hours invested without knowing if you are ready',
    description:
      'When there is no structured way to measure progress, it is easy to feel stuck despite constant effort and doubt whether your skills hold up to real expectations.',
  },
];

export const failureRisks: string[] = [
  'Spending months learning technologies without a clear direction',
  'Constantly switching between disconnected courses and tutorials',
  'Building projects without knowing whether they demonstrate relevant skills',
  'Struggling to explain your technical abilities in interviews',
  'Delaying career progress through uncertainty and stalled execution',
];

export const guidePillars: GuidePillar[] = [
  {
    icon: 'route',
    tag: 'DIRECTION',
    title: 'Structured, role-specific roadmaps',
    description:
      'Follow an intentional skill sequence tailored to your target engineering path so every concept prepares you for the next.',
  },
  {
    icon: 'flag',
    tag: 'CLARITY',
    title: 'Clearly defined learning milestones',
    description:
      'Break broad career goals into concrete checkpoints where you always know your current focus and what unlocks next.',
  },
  {
    icon: 'code_blocks',
    tag: 'PROOF',
    title: 'Practical projects & skill validation',
    description:
      'Apply what you learn in hands-on projects, submit repositories for rubric review, and confirm understanding with focused assessments.',
  },
  {
    icon: 'insights',
    tag: 'MOMENTUM',
    title: 'Measurable progress tracking',
    description:
      'See completed milestones, approved builds, and your real readiness trajectory instead of guessing how far you have come.',
  },
  {
    icon: 'groups',
    tag: 'COMMUNITY',
    title: 'Peer learning & collaboration',
    description:
      'Learn alongside peers and role alumni advancing down the same track so accountability replaces isolation.',
  },
];

export const careerPaths: CareerPathCard[] = [
  {
    id: 'fullstack',
    icon: 'developer_mode_tv',
    tone: 'blue',
    category: 'END-TO-END WEB ENGINEERING',
    title: 'Full-Stack Developer',
    summary:
      'Master interface engineering, backend APIs, data persistence, and automated testing—then prove it with complete web applications.',
    skills: ['TypeScript', 'React', 'Node.js & APIs', 'Databases', 'Testing'],
    milestoneTrack: 'Ordered modules -> Ship web apps -> Rubric validation',
  },
  {
    id: 'ai',
    icon: 'psychology',
    tone: 'violet',
    category: 'APPLIED AI & LLM SYSTEMS',
    title: 'AI Engineer',
    summary:
      'Design dependable AI-powered applications with structured workflows, retrieval pipelines, evaluation loops, and production APIs.',
    skills: ['Python', 'LLM Workflows', 'Retrieval & RAG', 'Evaluation', 'APIs'],
    milestoneTrack: 'Ordered modules -> Build AI apps -> Skill validation',
  },
  {
    id: 'ml',
    icon: 'hub',
    tone: 'green',
    category: 'MACHINE LEARNING & MODELING',
    title: 'ML Engineer',
    summary:
      'Turn foundational math and Python into disciplined feature engineering, model training, validation, and reproducible ML pipelines.',
    skills: ['Python & Math', 'Supervised ML', 'Feature Pipelines', 'Model Eval', 'Deployment'],
    milestoneTrack: 'Ordered modules -> Modeling builds -> Assessment checks',
  },
];

export const processSteps: ProcessStep[] = [
  {
    number: '01',
    icon: 'explore',
    title: 'Choose Your Path',
    copy: 'Select a career direction that aligns with your interests and goals.',
    detail:
      'Explore IT roles, understand core responsibilities, and compare stacks and demand signals before committing.',
  },
  {
    number: '02',
    icon: 'construction',
    title: 'Learn & Build',
    copy: 'Follow structured milestones, develop skills and build practical projects.',
    detail:
      'Move sequentially through curated learning nodes and turn concepts into real repository builds.',
  },
  {
    number: '03',
    icon: 'verified',
    title: 'Validate Your Skills',
    copy: 'Demonstrate your progress through completed milestones, projects and assessments.',
    detail:
      'Verify readiness through structured assessments and project evaluations you can confidently articulate.',
  },
];

export const successOutcomes: SuccessOutcome[] = [
  {
    title: 'Know exactly what to learn next',
    description: 'Replace roadmap anxiety with an ordered curriculum built for your target role.',
  },
  {
    title: 'Develop practical technical skills',
    description: 'Build engineering judgment through structured execution rather than passive watching.',
  },
  {
    title: 'Complete meaningful projects',
    description: 'Ship substantive software grounded in real functional and technical requirements.',
  },
  {
    title: 'Demonstrate your capabilities',
    description: 'Back up your knowledge with validated milestones, assessments, and project work.',
  },
  {
    title: 'Gain a clearer view of readiness',
    description: 'See measurable progress across your path instead of guessing where you stand.',
  },
  {
    title: 'Pursue opportunities with confidence',
    description: 'Walk into technical conversations ready to explain what you built and how it works.',
  },
];
