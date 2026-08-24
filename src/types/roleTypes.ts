
export interface Role {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  techStack: string[];
  availability: boolean;
}

export type RoleSummary = Pick<Role, 'id' | 'title' | 'description'>;

export type RoleOption = Pick<Role, 'id' | 'title'>;

export type ShowcaseRole = Omit<Role, 'availability'> & {
  imageAlt: string;
};

export interface RoleCardProps {
  role: Role;
}

export interface ShowcaseRoleCardProps {
  role: ShowcaseRole;
}

export type RoleTeaser = Pick<Role, 'id' | 'title' | 'description'>
  & Partial<Pick<Role, 'imageUrl' | 'techStack' | 'availability'>>;
