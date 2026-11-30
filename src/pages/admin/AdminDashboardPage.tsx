import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';

const AdminDashboardPage: React.FC = () => {
  return (
    <>
      <Header />
      <div className="p-8 max-w-4xl mx-auto my-12">
        <h1 className="font-headline-h2 text-headline-h2 text-heading-gray mb-6">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Roles Management Card */}
          <Link to="/admin/roles" className="block p-6 bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <span className="material-symbols-outlined text-primary text-4xl mr-4">badge</span>
              <h2 className="text-2xl font-semibold text-heading-gray">Manage Roles</h2>
            </div>
            <p className="text-base text-body-gray">View, add, edit, and delete roles in the system. Define tech stacks overview and availability for each role.</p>
          </Link>

          {/* Paths Management Card */}
          <Link to="/admin/paths" className="block p-6 bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <span className="material-symbols-outlined text-primary text-4xl mr-4">timeline</span>
              <h2 className="text-2xl font-semibold text-heading-gray">Manage Learning Paths</h2>
            </div>
            <p className="text-base text-body-gray">Create, update, and organize learning paths, including technologies and resources.</p>
          </Link>

          {/* Projects Management Card */}
          <Link to="/admin/projects" className="block p-6 bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <span className="material-symbols-outlined text-primary text-4xl mr-4">code_blocks</span>
              <h2 className="text-2xl font-semibold text-heading-gray">Manage Projects</h2>
            </div>
            <p className="text-base text-body-gray">Create and configure FS-0 and FS-1 projects, requirements, evaluation rubrics, and pilot flags.</p>
          </Link>

          {/* Project Submissions Card */}
          <Link to="/admin/projects/submissions" className="block p-6 bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center mb-4">
              <span className="material-symbols-outlined text-primary text-4xl mr-4">assignment_turned_in</span>
              <h2 className="text-2xl font-semibold text-heading-gray">Project Submissions</h2>
            </div>
            <p className="text-base text-body-gray">Review student repository submissions, request revisions, and approve project milestones.</p>
          </Link>
        </div>
      </div>
    </>
  );
};

export default AdminDashboardPage;