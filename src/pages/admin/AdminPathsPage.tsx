import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../../utils/auth';
import Header from '../../components/Header';
import type { AdminPath } from '../../types/admin';

const AdminPathsPage: React.FC = () => {
  const [paths, setPaths] = useState<AdminPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const response = await apiClient.get<AdminPath[]>('/admin/paths');
        setPaths(response.data);
      } catch (err) {
        setError('Failed to fetch paths.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPaths();
  }, []);

  const handleDelete = async (pathId: string) => {
    if (window.confirm('Are you sure you want to delete this path? This will also delete all associated technologies and resources.')) {
      try {
        await apiClient.delete(`/admin/paths/${pathId}`);
        setPaths(paths.filter((path) => path.id !== pathId));
      } catch (err) {
        setError('Failed to delete path.');
        console.error(err);
      }
    }
  };

  if (isLoading) return <div className="p-8">Loading paths...</div>;
  if (error) return <div className="p-8 text-error">{error}</div>;

  return (
    <>
      <Header />
      <div className="p-8 mt-12">
        <div className="flex justify-between items-center mb-6">
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">Manage Learning Paths</h1>
          <Link
            to="/admin/paths/new"
            className="bg-primary text-on-primary font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Add New Path
          </Link>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-sm">
          <ul className="divide-y divide-outline-variant">
            {paths.length === 0 ? (
              <li className="p-4 text-center text-on-surface-variant">No learning paths found.</li>
            ) : (
              paths.map((path) => (
                <li key={path.id} className="p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-on-surface">{path.title}</h3>
                    <p className="text-sm text-on-surface-variant">{path.description}</p>
                    <p className="text-xs text-on-surface-variant">Role: {path.role?.title || 'N/A'}</p>
                  </div>
                  <div className="flex gap-4">
                    <Link
                      to={`/admin/paths/${path.id}/projects`}
                      className="text-primary hover:underline"
                    >
                      Projects
                    </Link>
                    <Link
                      to={`/admin/paths/${path.id}/assessments`}
                      className="text-primary hover:underline"
                    >
                      Assessments
                    </Link>
                    <Link
                      to={`/admin/paths/${path.id}/edit`}
                      className="text-primary hover:underline"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(path.id)}
                      className="text-error hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </>
  );
};

export default AdminPathsPage;
