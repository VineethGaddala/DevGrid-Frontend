import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../../utils/auth';
import { isAxiosError } from 'axios';
import Header from '../../components/Header';

interface Role {
  id: string;
  title: string;
}

interface Resource {
  title: string;
  url: string;
  type: "ARTICLE" | "VIDEO" | "DOCUMENTATION";
}

interface Technology {
  order: number;
  name: string;
  icon: string;
  resources: Resource[];
}

const PathFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [complexity, setComplexity] = useState('');
  const [salary, setSalary] = useState('');
  const [employers, setEmployers] = useState(''); // Comma-separated string
  const [roleId, setRoleId] = useState('');
  const [technologies, setTechnologies] = useState<Technology[]>([]);

  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDependencies = async () => {
      try {
        const rolesResponse = await apiClient.get<Role[]>('/admin/roles');
        console.log("DEBUG:", rolesResponse);
        setAvailableRoles(rolesResponse.data);
      } catch (err) {
        setError('Failed to fetch roles for dropdown.');
        console.error(err);
      }
    };

    fetchDependencies();

    if (isEditing && id) {
      apiClient.get(`/admin/paths/${id}`)
        .then(response => {
          const { title, description, complexity, salary, employers, roleId, technologiesJson } = response.data;
          setTitle(title);
          setDescription(description);
          setComplexity(complexity);
          setSalary(salary);
          setEmployers(employers ? employers.join(', ') : '');
          setRoleId(roleId);
          setTechnologies(technologiesJson || []);
        })
        .catch(() => setError('Failed to fetch path data.'))
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const pathData = {
      title,
      description,
      complexity,
      salary,
      employers: employers.split(',').map(s => s.trim()).filter(Boolean), // Convert to array
      roleId,
      technologiesJson: technologies,
    };

    console.log("DEBUG:", pathData);

    try {
      if (isEditing && id) {
        await apiClient.put(`/admin/paths/${id}`, pathData);
      } else {
        await apiClient.post('/admin/paths', pathData);
      }
      navigate('/admin/paths');
    } catch (err) {
      if (isAxiosError(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Technology and Resource Handlers ---

  const handleTechChange = <K extends keyof Technology>(
    techIndex: number,
    field: K,
    value: Technology[K]
  ) => {
    const newTechs = [...technologies];
    newTechs[techIndex][field] = value;
    setTechnologies(newTechs);
  };

  const addTechnology = () => {
    setTechnologies([...technologies, { order: technologies.length + 1, name: '', icon: '', resources: [] }]);
  };

  const removeTechnology = (techIndex: number) => {
    setTechnologies(technologies.filter((_, i) => i !== techIndex));
  };

  const handleResourceChange = <K extends keyof Resource>(
    techIndex: number,
    resIndex: number,
    field: K,
    value: Resource[K]
  ) => {
    const newTechs = [...technologies];
    newTechs[techIndex].resources[resIndex][field] = value;
    setTechnologies(newTechs);
  };

  const addResource = (techIndex: number) => {
    const newTechs = [...technologies];
    newTechs[techIndex].resources.push({ title: '', url: '', type: 'ARTICLE' });
    setTechnologies(newTechs);
  };

  const removeResource = (techIndex: number, resIndex: number) => {
    const newTechs = [...technologies];
    newTechs[techIndex].resources = newTechs[techIndex].resources.filter((_, i) => i !== resIndex);
    setTechnologies(newTechs);
  };

  // --- End Handlers ---

  if (isLoading && isEditing) {
    return <div className="p-8">Loading path data...</div>;
  }

  return (
    <>
      <Header />
      <div className="p-8 max-w-2xl mx-auto mt-12">
        <h1 className="font-headline-h2 text-headline-h2 text-heading-gray mb-6">
          {isEditing ? 'Edit Learning Path' : 'Create New Learning Path'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="roleId" className="block text-sm font-medium text-on-surface-variant mb-1">Parent Role</label>
            <select
              id="roleId"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
              disabled={isEditing}
              required
            >
              <option value="" disabled>-- Select a Role --</option>
              {availableRoles.map(role => (
                <option key={role.id} value={role.id}>{role.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-on-surface-variant">Path Title</label>
            <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-on-surface-variant">Description</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" rows={3} required />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="complexity" className="block text-sm font-medium text-on-surface-variant">Complexity</label>
              <input id="complexity" type="text" value={complexity} onChange={(e) => setComplexity(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" required placeholder="e.g., Beginner" />
            </div>
            <div>
              <label htmlFor="salary" className="block text-sm font-medium text-on-surface-variant">Salary Range</label>
              <input id="salary" type="text" value={salary} onChange={(e) => setSalary(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" required placeholder="e.g., 3L-6L" />
            </div>
          </div>
          <div>
            <label htmlFor="employers" className="block text-sm font-medium text-on-surface-variant">Top Employers (comma-separated)</label>
            <input id="employers" type="text" value={employers} onChange={(e) => setEmployers(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-on-surface mb-4 border-b pb-2">Technologies & Resources</h3>
            <div className="space-y-6">
              {technologies.map((tech, techIndex) => (
                <div key={techIndex} className="p-4 border border-outline-variant rounded-lg space-y-4 bg-surface-container-lowest">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-on-surface">Technology #{techIndex + 1}</h4>
                    <button type="button" onClick={() => removeTechnology(techIndex)} className="text-sm text-error hover:underline">Remove</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="number" placeholder="Order" value={tech.order} onChange={(e) => handleTechChange(techIndex, 'order', parseInt(e.target.value) || 0)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" />
                    <input type="text" placeholder="Name" value={tech.name} onChange={(e) => handleTechChange(techIndex, 'name', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" />
                    <input type="text" placeholder="Icon (Material Symbol)" value={tech.icon} onChange={(e) => handleTechChange(techIndex, 'icon', e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary" />
                  </div>

                  {/* Resources Section */}
                  <div className="pl-4 border-l-2 border-surface-variant space-y-3">
                    <h5 className="text-sm font-medium text-on-surface-variant">Resources</h5>
                    {tech.resources.map((res, resIndex) => (
                      <div key={resIndex} className="p-3 border border-outline-variant rounded-md bg-surface space-y-2">
                        <div className="flex justify-between items-center">
                          <p className="text-xs font-semibold text-on-surface-variant">Resource #{resIndex + 1}</p>
                          <button type="button" onClick={() => removeResource(techIndex, resIndex)} className="text-xs text-error hover:underline">Remove</button>
                        </div>
                        <input
                          type="text"
                          placeholder="Resource Title"
                          value={res.title}
                          onChange={(e) => handleResourceChange(techIndex, resIndex, 'title', e.target.value)}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary text-sm"
                        />
                        <input
                          type="url"
                          placeholder="URL"
                          value={res.url}
                          onChange={(e) => handleResourceChange(techIndex, resIndex, 'url', e.target.value)}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary text-sm"
                        />
                        <select
                          value={res.type}
                          onChange={(e) => handleResourceChange(techIndex, resIndex, 'type', e.target.value as Resource['type'])}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary text-sm"
                        >
                          <option value="ARTICLE">Article</option>
                          <option value="VIDEO">Video</option>
                          <option value="DOCUMENTATION">Documentation</option>
                        </select>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addResource(techIndex)}
                      className="text-sm font-semibold text-primary hover:text-primary/80"
                    >
                      + Add Resource
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addTechnology}
                className="w-full text-center py-2 border-2 border-dashed border-outline-variant rounded-lg text-on-surface-variant hover:bg-surface-container-low transition-colors"
              >
                + Add Technology
              </button>
            </div>
          </div>
          {error && <p className="text-error text-sm p-3 bg-error/10 rounded-md">{error}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={isLoading} className="bg-primary text-on-primary font-semibold px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:bg-primary/70 disabled:cursor-not-allowed">
              {isLoading ? 'Saving...' : 'Save Path'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default PathFormPage;
