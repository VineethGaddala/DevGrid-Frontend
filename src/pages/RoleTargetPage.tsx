import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import apiClient, { setAccessToken } from '../utils/auth';
import { AxiosError, isAxiosError } from 'axios';

// Define a type for the data coming from the /api/admin/paths endpoint
interface PathData {
  id: string;
  title: string;
  description: string;
  complexity: string;
  salary: string;
  employers: string[];
  roleId: string;
  technologiesJson: Array<{ name: string }>;
  // You can add other properties from the 'path' model if needed
}

interface RoleStack {
  id: string;
  title: string;
  description: string;
  salary: string;
  complexity: string;
  employers: string[];
  availability: boolean;
  techStack: string;
}

// Local RoleCard Component
const RoleCard: React.FC<{ role: RoleStack, onSelect: (pathId: string) => void, isLoading: boolean }> = ({ role, onSelect, isLoading }) => {
  // const [isExpanded, setIsExpanded] = useState(false);

  // const toggleExpanded = () => {
  //   setIsExpanded(!isExpanded);
  // };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-surface-container-high shadow-sm sm-px-2 sm-py-6 flex flex-col hover:border-primary-container transition-colors group">
      <div className="p-6 flex flex-col gap-5 h-full">
        <div className="flex flex-col gap-1">
          <h3 className="font-headline-h3 text-headline-h3 text-heading-gray">{role.title}</h3>
        </div> 
        <div className="flex flex-col gap-3 py-4 border-y border-outline-variant/20 flex-grow">
          <div className="flex flex-col gap-1">
            <p className="font-code text-code text-on-surface bg-surface-container-low p-2 rounded-md whitespace-pre-wrap leading-tight">
              {/* {isExpanded || (role.description && role.description.length <= 40)
                ? role.description
                : `${role.description.substring(0, 40)}... `}
              {role.description.length > 40 && (
                <button
                  onClick={toggleExpanded}
                  className="text-primary text-sm font-medium focus:outline-none hover:underline"
                >
                  {isExpanded ? 'Show Less' : 'Show More'}
                </button>
              )} */}
              {role.description}
            </p>
          </div>
          <div className="flex flex-col gap-2 mt-2">
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-3 rounded-lg">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Salary</span>
              <span className="font-body text-body font-semibold text-heading-gray">{role.salary}</span>
            </div>
            <div className="bg-surface-container-low p-3 rounded-lg">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Complexity</span>
              <span className="font-body text-body font-semibold text-info">{role.complexity}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 mt-auto pt-2">
            <span className="font-label-caps text-label-caps text-on-surface-variant">Best Employers</span>
            <span className="font-body-sm text-body-sm text-on-surface">{Array.isArray(role.employers) ? role.employers.join(', ') : role.employers}</span>
          </div>
        </div>
        <button
          className={`w-full h-11 rounded-[10px] font-body text-body font-medium transition-colors mt-auto
            ${role.availability
              ? 'bg-primary/10 hover:bg-primary/10 text-primary border border-primary/20'
              : 'bg-surface-container-high text-on-surface-variant  bg-outline-variant cursor-not-allowed'
            }`}
          disabled={!role.availability || isLoading}
          onClick={() => role.availability && onSelect(role.id)}
        >
          {isLoading ? 'Selecting...' : (role.availability ? `Select ${role.title.split(' ')[0]}` : 'Coming soon...')}
        </button>
      </div>
    </div>
  );
};

const FullStackRolesPage: React.FC = () => {
  const navigate = useNavigate();
  const [roleStacks, setRoleStacks] = useState<RoleStack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const response = await apiClient.get('/paths');
        // Assuming the backend returns an array of paths that match the RoleStack structure
        // You might need to map the response data to fit the RoleStack interface
        setRoleStacks(response.data.map((path: PathData) => ({
          ...path,
          techStack: Array.isArray(path.technologiesJson) ? path.technologiesJson.map((technology) => technology.name).join(', ') : '',
          availability: true,
        })));
      } catch (err: unknown) {
        if(err instanceof AxiosError) setError(err.message)
        setError('Failed to fetch role paths.');
      } finally {
        setIsFetching(false);
      }
    };

    fetchPaths();
  }, []);

  const handleSubmit = async (pathId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/roles/selectRole', { pathId });
      const { accessToken } = response.data;
      if (accessToken) {
        setAccessToken(accessToken); // Store the new token with the techRole
      }
      navigate('/home');
    } catch (err) {
      let message = 'An unexpected error occurred.';
      if (isAxiosError(err) && err.response) {
        message = err.response.data.message || message;
      }
      setError(message);
      console.error("Failed to select role:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Global styles for Material Symbols */}
      <style>{`
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>
      <div className="bg-background text-on-background font-body min-h-screen pb-24">
        <Header />

        <main className="pt-24 px-gutter-mobile md:px-gutter-desktop max-w-container-max mx-auto">
          <div className="mb-section-gap max-w-3xl">
            <h1 className="font-headline-h3 text-headline-h3 text-heading-gray mb-4">Full Stack Developer</h1>
            <p className="font-body-lg text-body-lg text-body-gray">The Full Stack Developer role encompasses multiple technology stacks. Choose the path that best aligns with your career goals and interests. Each specialization offers unique challenges and opportunities.</p>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {isFetching ? (
            <div className="text-center p-8">Loading roles...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {roleStacks.map((stack) => (
                <RoleCard 
                  key={stack.id || stack.title} 
                  role={stack} 
                  onSelect={handleSubmit} 
                  isLoading={isLoading} />
              ))}
            </div>
          )}
        </main>

      </div>
    </>
  );
};

export default FullStackRolesPage;
