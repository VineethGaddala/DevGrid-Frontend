import React from 'react';
import { Link } from 'react-router-dom';
import './style.css';

// --- Types & Interfaces ---
interface Role {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  techStack: string[];
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
  active?: boolean;
}

// --- Data Constants ---
const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#', icon: 'home' },
  { label: 'Roles', href: '#', icon: 'work', active: true },
  { label: 'Resources', href: '#', icon: 'video_library' },
  { label: 'Path', href: '#', icon: 'map' },
  { label: 'Profile', href: '#', icon: 'person' },
];

const ROLES_DATA: Role[] = [
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    description:
      'Builds and maintains websites and web applications, ensuring optimal performance, user experience, and responsive design across all devices.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBV6bGPyYgPUjNKl6alYnwnBFbw5Rx7YxR_yu83bG3Exo92Cuszk-Kdc8AHXlENzNR4udeGHvtpYcmGbckK34tOF1jNc6zb-It1Eoq9GlBWQBrB4ljEg4OY63RR0YpCkzh1ModoHEYxegYMgfYP6YlBvbInOXQsABzk5VPIlFfFI03USiIGPgG-S5xDN5Ca9FrKVbEORFFyPCqz-hyAwOMMPN8k3Vqq-4V-Vx1SFmxW_yBqjbtTD_XAkg',
    imageAlt:
      'A focused software developer working on multiple monitors in a modern office setup.',
    techStack: ['HTML/CSS', 'JS/Python', 'Node/Django'],
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    description:
      'Analyzes complex datasets to extract actionable insights, build predictive models, and drive data-informed decision-making within organizations.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDS7OzugTsi9MbOOhYa2qbpxVxPpyrti1QdV9ZBGoyAPEJ4Yfd68OWDf50FQ7pooqCk-lcLcfO77LZ43d8CaAsTWEY1t-JAqKcFGPw39jwxwr2zSCLHpPoMc69JTkCb7ZndO8dlqm7ujayElAaWvDoa3XjHHXW0V5iwsXcD9gmdUDsanN3mCMtng8XiFbQ360V5leEDviL2SLdXUob5vwST-ybJ86sm_i2nJeZm8bOVrMe2CURNAy-JOA',
    imageAlt:
      'A data scientist analyzing complex data visualizations and charts on a large screen.',
    techStack: ['Python', 'R', 'SQL', 'ML Libraries'],
  },
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    description:
      'Bridges the gap between development and operations, automating deployment pipelines, managing infrastructure, and ensuring system reliability.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB9XreJywnFc0k28b-4MnhU5rAsYu8MyCfJSNUzSTTFlDuDnuragU5uCUedPDWWv6Jy5LVg0E80TtYQaAmX421AMe1mKrmnoP2XixRr1vk0YIEDSW1A-TiMUhmYXA6z09Cf9nuyTbDbxU2M6rOVsmtprbVSOm_R2YAJnGX3UU6BbwsUlogeZC8TGoKGftD5npRQxauFR3dcLvmv2sP1baKUkYOCcd7-uz5K1_68zXuts5ArytrNsQ6y0Q',
    imageAlt:
      'A DevOps engineer managing server infrastructure and deployment pipelines.',
    techStack: ['Docker', 'Kubernetes', 'AWS', 'Jenkins'],
  },
];

// --- Modular Sub-Components ---

// 1. Top Navbar Header
const HeaderNav: React.FC = () => {
  return (
    <header className="bg-surface fixed top-0 w-full shadow-sm z-50 flex items-center px-4 h-14 justify-between md:px-6">
      <div className="flex items-center gap-2 cursor-pointer active:opacity-80 transition-opacity">
        <span
          className="material-symbols-outlined text-primary"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          grid_view
        </span>
        <span className="font-semibold text-2xl text-primary font-sans">
          DevGrid
        </span>
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex gap-6 items-center">
        {NAV_ITEMS.map(item => (
          <Link
            key={item.label}
            to={item.href}
            className={`transition-colors px-3 py-2 rounded-md font-sans text-base ${
              item.active
                ? 'text-primary font-bold hover:bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low font-medium'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Mobile Menu Icon */}
      <div className="flex items-center md:hidden">
        <button
          aria-label="Open menu"
          className="material-symbols-outlined text-on-surface cursor-pointer p-2 rounded-full hover:bg-surface-container-low focus:outline-none"
        >
          menu
        </button>
      </div>
    </header>
  );
};

// 2. Individual Role Card
const RoleCard: React.FC<{ role: Role }> = ({ role }) => {
  return (
    <article className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="w-full md:w-1/3 lg:w-1/4 h-48 md:h-auto bg-surface-container flex-shrink-0">
        <img
          className="w-full h-full object-cover"
          src={role.imageUrl}
          alt={role.imageAlt}
          loading="lazy"
        />
      </div>
      <div className="p-6 flex flex-col justify-between flex-grow">
        <div>
          <h2 className="text-2xl font-semibold text-heading-gray mb-2">
            {role.title}
          </h2>
          <p className="text-base text-body-gray mb-4">{role.description}</p>
          <div className="mb-4">
            <span className="text-xs font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
              Core Tech Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {role.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 bg-surface-container-low text-body-gray rounded-full text-sm border border-surface-variant"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex justify-end">
          <button className="bg-primary text-on-primary text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
            Know More
          </button>
        </div>
      </div>
    </article>
  );
};


// --- Main Page Component ---
export default function RolesPage() {
  return (
    <div className="bg-background text-on-background antialiased font-sans min-h-screen flex flex-col pt-14 pb-16 md:pb-0">
      {/* Top Bar */}
      <HeaderNav />

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-6 py-8">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-heading-gray mb-2">
            Understand IT Roles
          </h1>
          <p className="text-lg text-body-gray max-w-2xl">
            Explore different career paths in technology. Understand the core
            responsibilities and the essential tech stack for each role.
          </p>
        </header>

        {/* Roles List */}
        <div className="flex flex-col gap-6">
          {ROLES_DATA.map((role) => (
            <RoleCard key={role.id} role={role} />
          ))}
        </div>
      </main>

    </div>
  );
}