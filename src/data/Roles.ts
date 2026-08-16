import type { Role } from '../types/roleTypes';
export const ROLES_DATA: Role[] = [
  {
    id: '1',
    title: 'Full Stack Developer',
    description:
      'Builds and maintains websites and web applications, ensuring optimal performance, user experience, and responsive design across all devices.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBV6bGPyYgPUjNKl6alYnwnBFbw5Rx7YxR_yu83bG3Exo92Cuszk-Kdc8AHXlENzNR4udeGHvtpYcmGbckK34tOF1jNc6zb-It1Eoq9GlBWQBrB4ljEg4OY63RR0YpCkzh1ModoHEYxegYMgfYP6YlBvbInOXQsABzk5VPIlFfFI03USiIGPgG-S5xDN5Ca9FrKVbEORFFyPCqz-hyAwOMMPN8k3Vqq-4V-Vx1SFmxW_yBqjbtTD_XAkg',
    imageAlt:
      'A focused software developer working on multiple monitors in a modern office setup.',
    techStack: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
    availability: true,
  },
  {
    id: '2',
    title: 'AI Engineer',
    description:
      'Designs and develops artificial intelligence models and systems, focusing on creating intelligent agents that can perceive, reason, and act.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDS7OzugTsi9MbOOhYa2qbpxVxPpyrti1QdV9ZBGoyAPEJ4Yfd68OWDf50FQ7pooqCk-lcLcfO77LZ43d8CaAsTWEY1t-JAqKcFGPw39jwxwr2zSCLHpPoMc69JTkCb7ZndO8dlqm7ujayElAaWvDoa3XjHHXW0V5iwsXcD9gmdUDsanN3mCMtng8XiFbQ360V5leEDviL2SLdXUob5vwST-ybJ86sm_i2nJeZm8bOVrMe2CURNAy-JOA',
    imageAlt:
      'An AI engineer working with complex neural network diagrams and data flows on a digital interface.',
    techStack: ['Python', 'Langchain', 'RAG', 'Vector Databases'],
    availability: false,
  },
  {
    id: '3',
    title: 'ML Engineer',
    description:
      'Focuses on operationalizing machine learning models, building scalable training pipelines, and deploying models into production environments.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB9XreJywnFc0k28b-4MnhU5rAsYu8MyCfJSNUzSTTFlDuDnuragU5uCUedPDWWv6Jy5LVg0E80TtYQaAmX421AMe1mKrmnoP2XixRr1vk0YIEDSW1A-TiMUhmYXA6z09Cf9nuyTbDbxU2M6rOVsmtprbVSOm_R2YAJnGX3UU6BbwsUlogeZC8TGoKGftD5npRQxauFR3dcLvmv2sP1baKUkYOCcd7-uz5K1_68zXuts5ArytrNsQ6y0Q',
    imageAlt:
      'An ML engineer monitoring a dashboard of model performance metrics and deployment pipelines.',
    techStack: ['Python', 'Docker', 'Kubernetes', 'MLflow'],
    availability: false,
  },
];