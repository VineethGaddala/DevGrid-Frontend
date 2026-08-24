export type CheerTemplate = 'NICE_PROGRESS' | 'KEEP_GOING' | 'STRONG_FINISH';

export interface PeerStanding {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  pathId: string;
  pathTitle: string;
  completed: number;
  total: number;
  percentage: number;
  rank: number;
}

export interface PeerAlumnus {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  alumniSince: string | null;
  completedPaths: Array<{
    pathId: string;
    pathTitle: string;
    completedAt: string | null;
  }>;
}

export interface PeerSummary {
  community: { roleId: string; roleTitle: string };
  viewer: {
    status: 'LEARNER' | 'ALUMNI';
    standing: PeerStanding | null;
    alumnus: PeerAlumnus | null;
  };
  counts: { learners: number; alumni: number };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PeerFeedItem {
  id: string;
  type: string;
  actor: Pick<PeerStanding, 'id' | 'displayName' | 'avatarUrl'> | null;
  message: string;
  technologyName: string | null;
  percentAfter: number | null;
  createdAt: string;
  cheerCount: number;
  hasCheered: boolean;
  canCheer: boolean;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  cheersPush: boolean;
  milestonesPush: boolean;
  digestPush: boolean;
  quietHoursStart: number | null;
  quietHoursEnd: number | null;
  timezone: string;
}

export interface DevGridNotification {
  id: string;
  type: 'CHEER' | 'MILESTONE' | 'WEEKLY_DIGEST';
  title: string;
  body: string;
  targetUrl: string | null;
  data: unknown;
  readAt: string | null;
  createdAt: string;
}

export interface AlumniResponse {
  community: { roleId: string; roleTitle: string };
  items: PeerAlumnus[];
  pagination: Pagination;
}

export interface LeaderboardResponse {
  items: PeerStanding[];
  pagination: Pagination;
  myStanding?: PeerStanding | null;
}

export interface PeerFeedResponse {
  items: PeerFeedItem[];
  nextCursor: string | null;
}

export interface NotificationsResponse {
  items: DevGridNotification[];
  preferences: NotificationPreferences;
}

export interface EncouragementOption {
  value: CheerTemplate;
  label: string;
  icon: string;
}
