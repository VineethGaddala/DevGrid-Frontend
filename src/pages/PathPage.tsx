import React, { useMemo, useEffect, useState } from 'react';
import Header from '../components/Header'; // Assuming Header is a shared component
import { useNavigate, Link} from 'react-router-dom';
import { isAxiosError } from 'axios';
import apiClient, {getAccessToken, decodeToken, type DecodedTokenPayload} from '../utils/auth'

// Define a type for the path node data
// The backend will provide the title, we will determine the rest on the frontend
interface PathNodeData {
  id: string; // Use technology name as a unique ID
  title: string;
  status: 'completed' | 'active' | 'locked';
  icon: string;
  description?: string; // For completed/active nodes
  position: 'left' | 'right'; // For alternating layout
}

interface Resources{
    title: string;
    url: string;
    type: "ARTICLE" | "VIDEO" ;
}

interface PathTechnology {
  order: number;
  name: string;
  icon: string;
  resources: Resources[];
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETED';
}



interface PathNodeProps {
  node: PathNodeData;
  isFirstActive: boolean;
  user: DecodedTokenPayload | null;
}

const PathNode: React.FC<PathNodeProps> = ({ node, isFirstActive, user }) => {
  const isCompleted = node.status === 'completed';
  const isActive = node.status === 'active';
  const isClickable = isCompleted || isActive;
  const isLocked = node.status === 'locked';


  const iconContainerClasses = `w-16 h-16 rounded-full flex items-center justify-center shadow-sm border-4 mb-3 relative z-10 ${
    isCompleted
      ? 'bg-primary text-on-primary border-surface ring-4 ring-primary/20'
      : isActive
      ? 'w-20 h-20 bg-surface text-primary border-primary animate-pulse ring-8 ring-primary/10'
      : 'bg-surface-variant text-outline shadow-none border-surface opacity-70'
  }`;

  const navigate = useNavigate();

  const handleNodeClick = () => {
    if (isClickable) {
      // Format the title for the URL (e.g., "HTML" -> "html")
      const urlTitle = node.title.toLowerCase().replace(/\s+/g, ' ');
      const userTechRole = user?.techRole?.toLowerCase().replace(/\s+/g, '-');
      // Ensure userTechRole is a string before navigating
      if (userTechRole) {
        navigate(`/resources/${userTechRole}/${encodeURIComponent(urlTitle)}`);
      }
    }
  };

  const iconSizeClass = isCompleted ? 'text-[32px]' : isActive ? 'text-[40px]' : 'text-[28px]';
  const iconFillClass = isCompleted ? 'icon-fill' : '';

  const textContainerClasses = `text-center bg-surface px-3 py-1.5 rounded-lg shadow-sm border border-surface-variant ${isClickable ? 'group-hover:shadow-md transition-shadow' : ''} ${
    isLocked ? 'opacity-70' : ''
  }`;

  const titleClasses = `font-headline-h3 text-body font-bold ${
    isLocked ? 'text-on-surface-variant' : 'text-on-surface'
  }`;

  const descriptionClasses = `font-body-sm text-body-sm ${
    isCompleted ? 'text-on-surface-variant' : isActive ? 'text-primary font-medium' : 'hidden'
  }`;
  
  const nodeClasses = `relative flex flex-col items-center w-full group ${
    node.position === 'left' ? 'translate-x-[-20%]' : 'translate-x-[20%]'
  } ${
    isClickable ? 'cursor-pointer' : ''
  }`;

  return (
    <div className={nodeClasses} onClick={handleNodeClick}>
      {/* Horizontal line for left-positioned nodes */}
      {/* {node.position === 'left' && (
        <div className="absolute -right-4 top-1/2 w-1/2 h-1 border-t-2 border-primary -z-10 hidden md:block"></div>
      )} */}
      <div className={iconContainerClasses}>
        <span className={`material-symbols-outlined ${iconFillClass} ${iconSizeClass}`}>
          {node.icon} 
        </span>
        {isActive && isFirstActive && (
          <div className="absolute -top-12 bg-inverse-surface text-inverse-on-surface font-label-caps text-label-caps px-4 py-2 rounded-lg whitespace-nowrap shadow-lg flex items-center gap-1">
            Start
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-inverse-surface"></div>
          </div>
        )}
      </div>
      <div className={textContainerClasses}>
        <h3 className={titleClasses}>{node.title}</h3>
        {node.description && <p className={descriptionClasses}>{node.description}</p>}
      </div>
    </div>
  );
};

const PathPage: React.FC = () => {

  const [pathNodes, setPathNodes] = useState<PathNodeData[]>([]);
  const [pathTitle, setPathTitle] = useState("Your Learning Path");
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []); // Decode token only on initial render

  useEffect(() => {
    const fetchPathData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Any user past onboarding (the backend serves the active path regardless of state)
        if (user && user.state !== 'NEW_USER') {
          // NEW: Fetch the combined path and progress data from one endpoint
          const response = await apiClient.get('/users/me/path');
          const pathData = response.data;

          if (pathData && pathData.technologiesJson) {
            setPathTitle(pathData.title);

            const technologies = pathData.technologiesJson;

            const completedCount = technologies.filter((t: PathTechnology) => t.status === 'COMPLETED').length;
            const totalCount = technologies.length;
            setCompletionPercentage(totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0);

            const nodes: PathNodeData[] = technologies.map((tech: PathTechnology, index: number) => {
              let description: string | undefined;
              if (tech.status === 'COMPLETED') {
                description = 'Completed';
              } else if (tech.status === 'ACTIVE') {
                description = 'Start here';
              }
              
              return {
                id: tech.name, // Use name as a key
                title: tech.name,
                status: tech.status.toLowerCase(), // API sends 'COMPLETED', 'ACTIVE', 'LOCKED'
                icon: tech.icon,
                position: index % 2 === 0 ? 'left' : 'right',
                description: description,
              };
            });

            setPathNodes(nodes);
          } else {
            setError("Could not find the learning path details.");
          }
        } else {
            // NEW_USER or missing/decoded user: there is no active path to load yet.
            setError("Your learning path is not properly configured. Please try selecting your role again.");
        }
      } catch (err: unknown) {
        console.error("Failed to fetch path data:", err);
        if (isAxiosError(err)) {
            setError(err.response?.data?.message || "An error occurred while fetching your learning path.");
        } else {
            setError("An unexpected error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPathData();
  }, [user]); // Re-fetch only when user object changes

  // Find the first active node to determine if the "Start" tooltip should be shown
  const firstActiveNodeIndex = pathNodes.findIndex(node => node.status === 'active');

  return (
    <>
    {/* Render only if user is available */}
    {user?.state !== 'NEW_USER' && (

    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col relative overflow-x-hidden">

      <Header /> 

      <div className="fixed top-14 w-full bg-surface/90 backdrop-blur-md z-40 border-b border-surface-variant px-gutter-mobile py-3 flex flex-col gap-2">
        <div className="flex justify-between items-end">
          <h1 className="font-headline-h3 text-lg md:text-headline-h3 text-on-surface truncate pr-4">{pathTitle}</h1>
          <span className="font-label-caps text-label-caps text-primary">{completionPercentage}% COMPLETED</span>
        </div>
        <div className="w-full h-2 bg-surface-variant rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-1000"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Main Path Content */}
      <main className="flex-1 w-full max-w-md mx-auto pt-32 pb-24 px-gutter-mobile relative mt-12">
        {/* Central Track Line */}
        {isLoading ? (
          <div className="text-center text-body-gray">Loading your path...</div>
        ) : error ? (
          <div className="text-center text-error bg-error-container p-4 rounded-lg">{error}</div>
        ) : (
          <>
            <div className="absolute left-1/2 top-32 bottom-24 w-1 -ml-[0.5px] bg-surface-variant z-0 rounded-full"></div>
            <div className="relative z-10 flex flex-col items-center gap-12 w-full">
              {pathNodes.map((node, index) => (
                <PathNode key={node.id} node={node} isFirstActive={index === firstActiveNodeIndex} user={user} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* The BottomNavBar from the HTML snippet is assumed to be a shared layout component
          and is not included directly in this page component.
      */}
    </div>
    )}
    {user?.state === 'NEW_USER' && (
      <div className="bg-background text-on-surface font-body antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-gutter-mobile space-y-6">
          {/* <span className="material-symbols-outlined text-6xl text-primary">explore</span> */}
          <h1 className="text-headline-h2 text-heading-gray max-w-sm">
            Choose a Tech Role
          </h1>
          <p className="text-body text-body-gray max-w-md">
            Your personalized learning path will appear here once you've selected a career goal.
          </p>
          <Link to="/roles" className="bg-primary hover:bg-primary-container text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95 flex items-center gap-2">
            Explore Roles
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </main>
      </div>
    )}
    </>
  );
};

export default PathPage;