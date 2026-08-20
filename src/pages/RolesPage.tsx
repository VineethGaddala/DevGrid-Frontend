import { useEffect, useState } from 'react';
import Header from '../components/Header';
import { RoleCard } from '../components/RoleCard';
import apiClient from '../utils/auth';

interface Role {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  availability: boolean;
  imageUrl: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient.get<Role[]>('/admin/roles')
      .then(response => {
        setRoles(response.data);
      })
      .catch(() => setError('Failed to fetch roles.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-background text-on-background antialiased min-h-screen flex flex-col pt-14 pb-16 md:pb-0">
      <Header />

      <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-heading-gray mb-2">
            Understand IT Roles
          </h1>
          <p className="text-lg text-body-gray max-w-2xl">
            Explore different career paths in technology. Understand the core responsibilities and the essential tech stack for each role.
          </p>
        </header>

        {isLoading ? (
          <div className="text-center p-8">Loading roles...</div>
        ) : error ? (
          <div className="text-center p-8 text-error">{error}</div>
        ) : (
          <div className="flex flex-col gap-6">
            {roles.map((role) => (
              <RoleCard key={role.id} role={role} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
