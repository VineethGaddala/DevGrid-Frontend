import { useEffect, useState } from 'react';
import Header from '../components/Header';
import { RoleCard } from '../components/RoleCard';
import apiClient from '../utils/auth';
import type { Role } from '../types/roleTypes';

export default function RolesPage() { 
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient.get<Role[]>('/roles')
      .then(response => {
        setRoles(response.data);
      })
      .catch(() => setError('Failed to fetch roles.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="bg-background text-on-background antialiased min-h-screen flex flex-col pt-14 pb-16 md:pb-0">
      <Header />

      <main className="flex-grow w-full max-w-container-max mx-auto px-gutter-mobile md:px-gutter-desktop py-8 md:py-10">
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#3979e7] px-6 py-8 text-on-primary shadow-lg md:px-9 md:py-10">
          <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Career explorer</p><h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Find your place in tech</h1><p className="mt-3 text-sm leading-6 text-white/85 md:text-base">Explore role paths, the skills behind them, and the technology stacks that help you get there.</p></div>
        </header>

        <div className="mt-8 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Choose a direction</p><h2 className="mt-1 text-2xl font-semibold text-heading-gray">Explore IT roles</h2></div>{!isLoading && !error && <span className="rounded-full bg-primary-fixed px-3 py-1.5 text-xs font-bold text-primary">{roles.length} roles</span>}</div>

        {isLoading ? ( 
          <div className="py-16 text-center text-body-gray"><span className="material-symbols-outlined animate-pulse text-4xl text-primary">explore</span><p className="mt-3">Loading role paths...</p></div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-error bg-error-container p-5 text-center text-on-error-container">{error}</div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {roles.map((role) => (
              <RoleCard key={role.id} role={role} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
