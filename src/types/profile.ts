import type { UserState } from './authTypes';

export interface ProfileResponse {
  profile: {
    id: string;
    displayName: string;
    email: string;
    role: string;
    state: UserState;
    joinedAt: string;
    firstName: string;
    lastName: string | null;
    username: string | null;
    avatarUrl: string | null;
    collegeName: string | null;
    degree: string | null;
    branch: string | null;
    graduationYear: number | null;
    bio: string | null;
  };
  github?: {
    connected: boolean;
    id: string | null;
    login: string | null;
    avatarUrl: string | null;
    connectedAt: string | null;
  };
  learning: {
    role: { id: string; title: string };
    path: { id: string; title: string };
    startedAt: string;
    completed: number;
    total: number;
    percentage: number;
    currentTechnology: string | null;
    completedTechnologies: Array<{
      name: string;
      completedAt: string | null;
      order: number;
    }>;
    projects?: {
      approved: number;
      total: number;
      activeProjectTitle: string | null;
    };
  } | null;
  community: {
    status: 'LEARNER' | 'ALUMNI';
    rank: number | null;
    learnerCount: number;
    alumniCount: number;
    completedPaths: Array<{
      pathId: string;
      pathTitle: string;
      completedAt: string | null;
    }>;
    cheersReceived: number;
    cheersSent: number;
  } | null;
}

export interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  helper: string;
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  description: string;
  earnedAt: string | null;
}
