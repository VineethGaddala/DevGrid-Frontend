import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../../utils/auth'; 
import { isAxiosError } from 'axios';
import Header from '../../components/Header';

const RoleFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStackInput, setTechStackInput] = useState(''); // New state for raw input
  const [availability, setAvailability] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(isEditing); // Start in loading state if editing
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing && id) {
      apiClient
        .get(`/admin/roles/${id}`)
        .then((response) => {
          const { title, description, techStack, availability, imageUrl } = response.data;
          console.log(techStack);
          setTitle(title);
          setTechStackInput(techStack ? techStack.join(', ') : ''); // Initialize raw input
          setDescription(description);
          setImageUrl(imageUrl || '');
          setAvailability(availability)
        })
        .catch(() => setError('Failed to fetch role data.'))
        .finally(() => setIsLoading(false));
    }
  }, [id, isEditing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Parse techStack from the raw input string only on submit
    const parsedTechStack = techStackInput.split(',').map(s => s.trim()).filter(Boolean);

    const roleData = { title, description, techStack: parsedTechStack, availability, imageUrl };
    console.log("Updating:", roleData.techStack);

    try {
      if (isEditing && id) {
        await apiClient.put(`/admin/roles/${id}`, roleData);
      } else {
        console.log("calling api");
        await apiClient.post('/admin/roles', roleData);
      }
      navigate('/admin/roles');
    } catch (err) {
      if (isAxiosError(err) && err.response) {
        setError(err.response.data.message || 'An error occurred.');
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="p-8 max-w-2xl mx-auto mt-12">
        <h1 className="font-headline-h2 text-headline-h2 text-heading-gray mb-6">
          {isEditing ? 'Edit Role' : 'Create New Role'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-on-surface-variant">Title</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              required
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-on-surface-variant">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              rows={4}
              required
            />
          </div>
          <div>
            <label htmlFor="techStack" className="block text-sm font-medium text-on-surface-variant">Tech Stack (comma-separated)</label>
            <textarea
              id="techStack"
              value={techStackInput} // Bind to raw input state
              onChange={(e) => setTechStackInput(e.target.value)} // Update raw input state
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
              rows={3}
              placeholder="e.g., React, Node.js, PostgreSQL"
            />
          </div>
          <div className="flex items-center">
            <input
              id="availability"
              type="checkbox"
              checked={availability}
              onChange={(e) => setAvailability(e.target.checked)}
              className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
            />
            <label htmlFor="availability" className="ml-2 block text-sm font-medium text-on-surface-variant">
              Available
            </label>
          </div>

          <div>
            <label htmlFor="imageUrl" className="block text-sm font-medium text-on-surface-variant">Image URL</label>
            <input
              id="imageUrl"
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
            />
          </div>
          {error && <p className="text-error">{error}</p>}
          <button type="submit" disabled={isLoading} className="bg-primary text-on-primary font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:bg-primary/70">
            {isLoading ? 'Saving...' : 'Save Role'}
          </button>
        </form>
      </div>
    </>
  );
};

export default RoleFormPage;