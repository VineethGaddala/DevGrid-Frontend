import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../utils/auth';
import Header from '../../components/Header';
import type { AdminRoleSummary } from '../../types/admin';

const AdminRolesPage: React.FC = () => {
  const [roles, setRoles] = useState<AdminRoleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await apiClient.get<AdminRoleSummary[]>('/admin/roles');
        setRoles(response.data);
      } catch (err) {
        setError('Failed to fetch roles.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoles();
  }, []);

  const handleDelete = async (roleId: string) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      try {
        await apiClient.delete(`/admin/roles/${roleId}`);
        setRoles(roles.filter((role) => role.id !== roleId));
      } catch (err) {
        setError('Failed to delete role.');
        console.error(err);
      }
    }
  };

  if (isLoading) return <div className="p-8">Loading roles...</div>;
  if (error) return <div className="p-8 text-error">{error}</div>;

  return (
    <>
      <Header />
      <div className="p-8 mt-12">
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">Manage Roles</h1>
          <Link
            to="/admin/roles/new"
            className="bg-primary text-on-primary font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Add New Role
          </Link>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm">
          <ul className="divide-y divide-outline-variant">
            {roles.map((role) => (
              <li key={role.id} className="p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-on-surface">{role.title}</h3>
                  <p className="text-sm text-on-surface-variant">{role.description}</p>
                </div>
                <div className="flex gap-4">
                  <Link
                    to={`/admin/roles/${role.id}/edit`}
                    className="text-primary hover:underline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(role.id)}
                    className="text-error hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default AdminRolesPage;
