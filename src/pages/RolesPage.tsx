import Header from '../components/Header';
import { RoleCard } from '../components/RoleCard';
import { ROLES_DATA } from '../data/Roles';

export default function RolesPage() {
  return (
    <div className="bg-background text-on-background antialiased min-h-screen flex flex-col pt-14 pb-16 md:pb-0">
      <Header pathname="/roles" />

      <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-heading-gray mb-2">
            Understand IT Roles
          </h1>
          <p className="text-lg text-body-gray max-w-2xl">
            Explore different career paths in technology. Understand the core responsibilities and the essential tech stack for each role.
          </p>
        </header>

        <div className="flex flex-col gap-6">
          {ROLES_DATA.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      </main>
    </div>
  );
}
